import "jsr:@supabase/functions-js/edge-runtime.d.ts";

type Mode = "explain" | "image-solve" | "lesson" | "plan" | "generate";
type JsonObject = Record<string, unknown>;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Vary": "Origin",
};
const MAX_BODY_BYTES = 7 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-3.8-flash";
const SUBJECTS = new Set(["matematik","turkce","fizik","kimya","biyoloji","tarih","cografya","edebiyat","ingilizce"]);
const TRACKS = new Set(["YKS-TYT","YKS-AYT","LGS","KPSS"]);
const DAYS = new Set(["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"]);
const WINDOWS = new Map<string,{startedAt:number;count:number}>();

function json(data: JsonObject, status = 200): Response {
  return new Response(JSON.stringify(data), {status,headers:{...corsHeaders,"Content-Type":"application/json","Cache-Control":"no-store"}});
}
function val(value: unknown, max = 7000): string {
  return typeof value === "string" ? value.trim().slice(0,max) : "";
}
function record(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function parseJson(raw: string): JsonObject {
  const parsed = JSON.parse(raw.trim());
  if (!record(parsed)) throw new Error("EMPTY_MODEL_RESPONSE");
  return parsed;
}
function modelText(data: any): string {
  const parts = data?.candidates?.[0]?.content?.parts;
  return Array.isArray(parts) ? parts.map((part:any)=>typeof part?.text==="string"?part.text:"").join("\n").trim() : "";
}
async function gemini(apiKey:string,prompt:string,image?:{mimeType:string;base64:string},maxTokens=3500):Promise<JsonObject>{
  const parts:any[]=[{text:prompt}];
  if(image) parts.push({inlineData:{mimeType:image.mimeType,data:image.base64}});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),45000);
  try{
    const url="https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(MODEL)+":generateContent";
    const response=await fetch(url,{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:{responseMimeType:"application/json",maxOutputTokens:maxTokens}})});
    if(response.status===429) throw new Error("PROVIDER_RATE_LIMIT");
    if(!response.ok){
      const detail=await response.text().catch(()=>"");
      console.error("Gemini provider error",response.status,detail.slice(0,350));
      if(response.status===401||response.status===403) throw new Error("PROVIDER_CONFIGURATION");
      throw new Error("PROVIDER_UNAVAILABLE");
    }
    const result=await response.json();
    const output=modelText(result);
    if(!output) throw new Error("EMPTY_MODEL_RESPONSE");
    return parseJson(output);
  }finally{clearTimeout(timer);}
}
async function verifyDraft(apiKey:string,question:string,draft:JsonObject){
  const result=await gemini(apiKey,[
    "İkinci geçiş denetçisi ol; bağımsız doğrulama garantisi verme.",
    "Soruyu ve taslak çözümü mantık, hesap, seçenek ve cevap tutarlılığı açısından eleştir. Eksik bilgi varsa uncertain de. Hata bulursan needs_revision; sorun görünmüyorsa consistent; emin değilsen uncertain seç.",
    "Yalnızca JSON döndür: {\"status\":\"consistent|needs_revision|uncertain\",\"issues\":[\"...\"],\"note\":\"...\"}.",
    "Soru: "+question.slice(0,4500),
    "İlk yanıt: "+JSON.stringify(draft).slice(0,8500),
  ].join("\n\n"),undefined,900);
  const status=result.status==="consistent"||result.status==="needs_revision"?result.status:"uncertain";
  const issues=Array.isArray(result.issues)?result.issues.filter((x)=>typeof x==="string").slice(0,5).map((x)=>val(x,250)):[];
  return {status,issues,note:val(result.note,500)||"İkinci AI incelemesi tamamlandı; bağımsız uzman kontrolü değildir."};
}
function validateQuestions(value:unknown):string[]{
  const issues:string[]=[];
  if(!Array.isArray(value)||value.length<1||value.length>5)return ["1 ile 5 arasında soru üretilmelidir."];
  const stems=new Set<string>();
  value.forEach((raw,index)=>{
    const label="Soru "+(index+1);
    if(!record(raw)){issues.push(label+": soru nesnesi geçersiz.");return;}
    const stem=val(raw.stem,2500);
    const options=Array.isArray(raw.options)?raw.options.map((x)=>val(x,500)):[];
    const explanation=val(raw.explanation,3500);
    const steps=Array.isArray(raw.explanationSteps)?raw.explanationSteps.filter((x)=>typeof x==="string"&&val(x)):[];
    const outcomes=Array.isArray(raw.learningOutcomes)?raw.learningOutcomes.filter((x)=>typeof x==="string"&&val(x)):[];
    if(stem.length<20)issues.push(label+": soru kökü çok kısa.");
    if(![4,5].includes(options.length)||options.some((x)=>!x))issues.push(label+": dört veya beş dolu seçenek gerekli.");
    if(new Set(options.map((x)=>x.toLocaleLowerCase("tr-TR"))).size!==options.length)issues.push(label+": tekrar eden seçenek var.");
    if(!Number.isInteger(raw.correctIndex)||Number(raw.correctIndex)<0||Number(raw.correctIndex)>=options.length)issues.push(label+": doğru cevap indeksi geçersiz.");
    if(explanation.length<30)issues.push(label+": açıklama yetersiz.");
    if(steps.length<2)issues.push(label+": en az iki çözüm adımı gerekli.");
    if(!outcomes.length)issues.push(label+": kazanım belirtilmemiş.");
    if(!["Kolay","Orta","Zor"].includes(String(raw.difficulty)))issues.push(label+": zorluk düzeyi geçersiz.");
    const key=stem.replace(/\s+/g," ").toLocaleLowerCase("tr-TR");
    if(key&&stems.has(key))issues.push(label+": aynı üretimde yinelenen soru kökü.");
    if(key)stems.add(key);
  });
  return issues;
}
async function verifyUser(request:Request):Promise<{id:string}|null>{
  const auth=request.headers.get("Authorization")||"";
  const match=auth.match(/^Bearer\s+(.+)$/i);
  const url=Deno.env.get("SUPABASE_URL");
  const key=Deno.env.get("SUPABASE_ANON_KEY")||Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if(!match||!url||!key)return null;
  const response=await fetch(url+"/auth/v1/user",{headers:{apikey:key,Authorization:"Bearer "+match[1]}});
  if(!response.ok)return null;
  const user=await response.json().catch(()=>null);
  return typeof user?.id==="string"?{id:user.id}:null;
}
function rateLimit(userId:string):boolean{
  const now=Date.now(),current=WINDOWS.get(userId);
  if(!current||now-current.startedAt>=60000){WINDOWS.set(userId,{startedAt:now,count:1});return true;}
  if(current.count>=10)return false;
  current.count++;return true;
}
function validBase64(value:string):boolean{
  return value.length>0&&/^[A-Za-z0-9+/]+={0,2}$/.test(value)&&value.length%4===0;
}
function makePrompt(mode:Mode,body:JsonObject):string{
  const track=TRACKS.has(val(body.track))?val(body.track):"YKS-TYT";
  const subject=SUBJECTS.has(val(body.subject))?val(body.subject):"matematik";
  if(mode==="explain"){
    const question=val(body.questionText);
    if(question.length<10)throw new Error("INVALID_QUESTION");
    return [
      "Türkçe konuşan bir sınav öğretmeni gibi davran. Sorunun çözümünü öğretici, açık ve adım adım anlat.",
      "Soruda olmayan bilgileri uydurma. Belirsiz veri varsa belirt. Varsa canonicalAnswer ve canonicalExplanation ile çelişirsen bunu açıkça bildir.",
      "Yalnızca JSON döndür: {\"answer\":\"...\",\"steps\":[\"...\"],\"concept\":\"...\",\"commonTrap\":\"...\",\"studyTip\":\"...\",\"confidence\":\"high|medium|low\"}.",
      "Sınav: "+track+". Ders: "+subject+". Konu: "+(val(body.topic,200)||"Belirtilmedi")+".",
      "Soru: "+question,
      "Öğrenci cevabı: "+(val(body.studentAnswer,500)||"Belirtilmedi"),
      "Referans cevap anahtarı: "+(val(body.canonicalAnswer,500)||"Yok"),
      "Referans açıklama: "+(val(body.canonicalExplanation,1800)||"Yok"),
    ].join("\n\n");
  }
  if(mode==="image-solve"){
    return [
      "Görseldeki sınav sorusunu dikkatlice oku. Önce okunabilen soru metnini, seçenekleri, tablo/şekil verilerini çıkar; sonra çöz.",
      "Okunmayan karakteri veya eksik şekil bilgisini tahmin edip gerçekmiş gibi yazma. [okunamadı] olarak işaretle ve eminlik seviyesini düşür.",
      "Sadece JSON döndür: {\"recognizedText\":\"...\",\"answer\":\"...\",\"steps\":[\"...\"],\"concept\":\"...\",\"commonTrap\":\"...\",\"confidence\":\"high|medium|low\"}.",
      "Sınav: "+track+". Ders: "+subject+". Öğrenci notu: "+val(body.userNote,800),
    ].join("\n\n");
  }
  if(mode==="lesson"){
    const topic=val(body.topic,300);if(!topic)throw new Error("INVALID_TOPIC");
    return [
      "Deneyimli Türkçe sınav öğretmeni gibi davran. Konuyu sınav düzeyinde, pedagojik ve özgün anlat.",
      "Kavramları tanımla, neden-sonuç ilişkisi kur, yaygın karışıklıkları belirt. Resmî müfredat bilgisi, tarih, yazar-eser veya formül uydurma; kesinlik yoksa not et.",
      "Sadece JSON döndür: {\"title\":\"...\",\"summary\":\"...\",\"sections\":[{\"heading\":\"...\",\"content\":\"...\",\"bullets\":[\"...\"]}],\"examples\":[{\"prompt\":\"...\",\"solution\":\"...\"}],\"selfCheck\":[{\"question\":\"...\",\"answer\":\"...\"}]}.",
      "Konu: "+topic+". Sınav: "+track+". Ders: "+subject+". Seviye: "+(val(body.level,80)||"YKS")+".",
    ].join("\n\n");
  }
  if(mode==="plan"){
    const weak=Array.isArray(body.weakTopics)?body.weakTopics.slice(0,8):[];
    const mistakes=Array.isArray(body.unresolvedMistakes)?body.unresolvedMistakes.slice(0,30):[];
    const recent=Array.isArray(body.recentTests)?body.recentTests.slice(-12):[];
    const blocks=Array.isArray(body.existingStudyBlocks)?body.existingStudyBlocks.slice(0,30):[];
    return [
      "Öğrencinin ölçülen eksiklerine göre dengeli, uygulanabilir 7 günlük Türkçe sınav çalışma planı hazırla.",
      "Düşük başarı oranını ve tekrarlayan yanlışları önceliklendir. Mevcut tamamlanmamış blokları dikkate al. Dinlenme ve tekrar alanı bırak; günlük hedefi aşırı yükseltme. Soru sayısı 1-100, süre 10-180 dakika olsun.",
      "Sadece JSON döndür: {\"summary\":\"...\",\"tasks\":[{\"day\":\"Pzt|Sal|Çar|Per|Cum|Cmt|Paz\",\"subject\":\"matematik|turkce|fizik|kimya|biyoloji|tarih|cografya|edebiyat|ingilizce\",\"title\":\"...\",\"durationMinutes\":45,\"targetQuestions\":20,\"timeSlot\":\"18:00\",\"objective\":\"...\"}]}",
      "Sınav: "+val(body.targetExam,20)+". Günlük hedef: "+Math.max(5,Math.min(200,Number(body.dailyQuestionGoal)||30))+". Sınav tarihi: "+val(body.examDate,20)+".",
      "Ölçülen zayıf konular: "+JSON.stringify(weak).slice(0,4500),
      "Açık yanlış kayıtları: "+JSON.stringify(mistakes).slice(0,6000),
      "Son denemeler: "+JSON.stringify(recent).slice(0,4500),
      "Mevcut plan blokları: "+JSON.stringify(blocks).slice(0,4500),
    ].join("\n\n");
  }
  if(mode==="generate"){
    const topic=val(body.topic,300);if(!topic)throw new Error("INVALID_TOPIC");
    const difficulty=["Kolay","Orta","Zor"].includes(val(body.difficulty))?val(body.difficulty):"Orta";
    const count=Math.max(1,Math.min(5,Number(body.count)||3));
    return [
      "Sınav odaklı, özgün, nitelikli ve yeni nesil soru taslakları hazırla. Klişe şablon kullanma; yorum, çıkarım, problem çözme veya birden fazla kazanımı birlikte ölç.",
      "Doğru cevabı ve çözümü yeniden hesapla. 4 veya 5 seçenek, tam bir doğru cevap, en az iki çözüm adımı ve somut kazanım ver. Kaynak uydurma, resmî sınav sorusu olduğunu iddia etme.",
      "Sadece JSON döndür: {\"questions\":[{\"topicLabel\":\"...\",\"difficulty\":\"Kolay|Orta|Zor\",\"stem\":\"...\",\"passage\":\"...\",\"options\":[\"...\"],\"correctIndex\":0,\"explanation\":\"...\",\"explanationSteps\":[\"...\",\"...\"],\"learningOutcomes\":[\"...\"],\"assessmentSkills\":[\"...\"]}]}.",
      "Sınav: "+track+". Ders: "+subject+". Konu: "+topic+". Zorluk: "+difficulty+". Soru sayısı: "+count+".",
    ].join("\n\n");
  }
  throw new Error("INVALID_MODE");
}

Deno.serve(async(request:Request)=>{
  if(request.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
  if(request.method==="GET")return json({service:"netrota-ai",status:"ready",providerConfigured:Boolean(Deno.env.get("GEMINI_API_KEY")),authentication:"supabase-auth-required",model:MODEL});
  if(request.method!=="POST")return json({error:"method_not_allowed"},405);
  try{
    const contentLength=Number(request.headers.get("content-length")||0);
    if(contentLength>MAX_BODY_BYTES)return json({error:"image_too_large"},413);
    const raw=await request.text();
    if(new TextEncoder().encode(raw).length>MAX_BODY_BYTES)return json({error:"image_too_large"},413);
    let body:unknown;try{body=JSON.parse(raw);}catch{return json({error:"invalid_request"},400);}
    if(!record(body))return json({error:"invalid_request"},400);
    const user=await verifyUser(request);
    if(!user)return json({error:"unauthorized"},401);
    if(!rateLimit(user.id))return json({error:"rate_limited"},429);
    const apiKey=Deno.env.get("GEMINI_API_KEY");
    if(!apiKey)return json({error:"gemini_not_configured"},503);
    const mode=val(body.mode,30) as Mode;
    if(!["explain","image-solve","lesson","plan","generate"].includes(mode))return json({error:"invalid_mode"},400);
    if(mode==="image-solve"){
      const mimeType=val(body.mimeType,60),base64=val(body.imageBase64,MAX_BODY_BYTES);
      if(!["image/jpeg","image/png","image/webp"].includes(mimeType))return json({error:"invalid_image"},415);
      if(!validBase64(base64)||base64.length*0.75>MAX_IMAGE_BYTES)return json({error:"image_too_large"},413);
      const prompt=makePrompt(mode,body);
      const first=await gemini(apiKey,prompt,{mimeType,base64},3000);
      const review=await verifyDraft(apiKey,prompt,first);
      return json({...first,verification:{status:review.status==="consistent"?"second_pass_reviewed":review.status,issues:review.issues,note:review.note}});
    }
    const prompt=makePrompt(mode,body);
    const first=await gemini(apiKey,prompt,undefined,mode==="lesson"?5000:mode==="generate"?4500:3000);
    if(mode==="explain"){
      const review=await verifyDraft(apiKey,prompt,first);
      return json({...first,verification:review});
    }
    if(mode==="generate"){
      const issues=validateQuestions(first.questions);
      if(issues.length)return json({questions:[],validation:{passed:false,issues}});
      const rows=first.questions as JsonObject[];
      const audits:JsonObject[]=[];
      for(let i=0;i<rows.length;i++){
        const q=rows[i];
        const check=await verifyDraft(apiKey,val(q.stem,2500),q);
        audits.push({index:i,status:check.status,issues:check.issues});
      }
      return json({questions:first.questions,validation:{passed:true,issues:[]},questionAudit:audits,publication:"draft_only_teacher_review_required",note:"Biçim denetimi ve ikinci AI kontrolü, eğitmen incelemesi olmadan yayımlama izni vermez."});
    }
    if(mode==="plan"){
      const rows=Array.isArray(first.tasks)?first.tasks.slice(0,14):[];
      const tasks=rows.flatMap((raw:unknown)=>{
        if(!record(raw))return [];
        const day=val(raw.day,10),subject=val(raw.subject,30),duration=Number(raw.durationMinutes),questions=Number(raw.targetQuestions);
        if(!DAYS.has(day)||!SUBJECTS.has(subject))return [];
        if(!Number.isFinite(duration)||duration<10||duration>180||!Number.isFinite(questions)||questions<1||questions>100)return [];
        return [{day,subject,title:val(raw.title,120)||"Konu tekrarı",durationMinutes:Math.round(duration),targetQuestions:Math.round(questions),timeSlot:val(raw.timeSlot,20)||"18:00",objective:val(raw.objective,500)}];
      });
      if(!tasks.length)return json({error:"invalid_plan",message:"Üretilen plan güvenli ve uygulanabilir görevlerden oluşmadı. Yeniden deneyin."},422);
      return json({...first,tasks});
    }
    return json(first);
  }catch(error){
    const code=error instanceof Error?error.message:"UNKNOWN";
    if(code==="PROVIDER_RATE_LIMIT")return json({error:"rate_limited"},429);
    if(code==="PROVIDER_CONFIGURATION")return json({error:"provider_unavailable"},503);
    if(code==="PROVIDER_UNAVAILABLE"||code==="EMPTY_MODEL_RESPONSE")return json({error:"provider_unavailable"},502);
    if(code==="INVALID_QUESTION"||code==="INVALID_TOPIC"||code==="INVALID_MODE")return json({error:code.toLowerCase()},400);
    console.error("NetRota AI request failed",code);
    return json({error:"provider_unavailable"},502);
  }
});
