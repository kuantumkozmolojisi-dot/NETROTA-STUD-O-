import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award, BookOpen, Check, ChevronRight, Crown, Gamepad2, Globe2, Loader2,
  MessageCircle, Plus, RefreshCw, Send, ShieldCheck, Swords, Trophy, Users,
  UsersRound, Zap,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

type GameType = 'yazar-eser' | 'kronoloji' | 'kavram' | 'harita';
type Tab = 'games' | 'friends' | 'duels' | 'rooms' | 'leaderboard' | 'groups' | 'community' | 'events';
type SocialUser = { id: string; email?: string | null };
type PublicProfile = { user_id: string; username: string; display_name: string; bio?: string | null };
type GameQuestion = { prompt: string; options: string[]; correctIndex?: number; correctOrder?: string[]; explanation: string; map?: boolean };
type FriendRequest = { id: string; requester_id: string; recipient_id: string; status: string; created_at: string };
type Duel = { id: string; challenger_id: string; opponent_id: string; status: string; question_set: GameQuestion[]; challenger_score: number; opponent_score: number; winner_id?: string | null; created_at: string };
type Room = { id: string; invite_code: string; title: string; host_id: string; max_players: number; status: string; question_set: GameQuestion[]; created_at: string };
type Group = { id: string; invite_code: string; title: string; description: string; owner_id: string; member_count?: number };
type CommunityPost = { id: string; author_id: string; content: string; like_count: number; comment_count: number; created_at: string; author_name?: string };
type PointEvent = { user_id: string; points: number; created_at: string };
type MapPoint = { name: string; x: number; y: number };

const WRITERS = [
  ['Reşat Nuri Güntekin', 'Çalıkuşu'], ['Halide Edib Adıvar', 'Ateşten Gömlek'],
  ['Yakup Kadri Karaosmanoğlu', 'Yaban'], ['Peyami Safa', 'Dokuzuncu Hariciye Koğuşu'],
  ['Sabahattin Ali', 'Kürk Mantolu Madonna'], ['Ahmet Hamdi Tanpınar', 'Huzur'],
  ['Yaşar Kemal', 'İnce Memed'], ['Orhan Kemal', 'Bereketli Topraklar Üzerinde'],
  ['Hüseyin Rahmi Gürpınar', 'Şıpsevdi'], ['Mehmet Rauf', 'Eylül'],
  ['Namık Kemal', 'İntibah'], ['Ziya Paşa', 'Zafernâme'],
  ['Ömer Seyfettin', 'Kaşağı'], ['Sait Faik Abasıyanık', 'Semaver'],
  ['Samipaşazade Sezai', 'Sergüzeşt'], ['Recaizade Mahmut Ekrem', 'Araba Sevdası'],
  ['Halit Ziya Uşaklıgil', 'Mai ve Siyah'], ['Refik Halit Karay', 'Memleket Hikâyeleri'],
  ['Cenap Şahabettin', 'Elhân-ı Şitâ'], ['Ahmet Mithat Efendi', 'Felâtun Bey ile Râkım Efendi'],
  ['Abdülhak Hâmid Tarhan', 'Makber'], ['Şemsettin Sami', 'Taaşşuk-ı Talat ve Fitnat'],
  ['Nabizade Nâzım', 'Karabibik'], ['Tevfik Fikret', 'Rübab-ı Şikeste'],
  ['Mehmet Âkif Ersoy', 'Safahat'], ['Yahya Kemal Beyatlı', 'Kendi Gök Kubbemiz'],
  ['Faruk Nafiz Çamlıbel', 'Han Duvarları'], ['Orhan Veli Kanık', 'Garip'],
  ['Attilâ İlhan', 'Ben Sana Mecburum'], ['Cahit Sıtkı Tarancı', 'Otuz Beş Yaş'],
  ['Necip Fazıl Kısakürek', 'Çile'], ['Nâzım Hikmet', 'Memleketimden İnsan Manzaraları'],
  ['Behçet Necatigil', 'Kapalı Çarşı'], ['Sezai Karakoç', 'Mona Rosa'],
  ['Tarık Buğra', 'Küçük Ağa'], ['Kemal Tahir', 'Devlet Ana'],
  ['Fakir Baykurt', 'Yılanların Öcü'], ['Rıfat Ilgaz', 'Hababam Sınıfı'],
  ['Oğuz Atay', 'Tutunamayanlar'], ['Haldun Taner', 'Keşanlı Ali Destanı'],
  ['Aziz Nesin', 'Zübük'], ['Füruzan', 'Parasız Yatılı'],
  ['Adalet Ağaoğlu', 'Ölmeye Yatmak'], ['Tomris Uyar', 'Dizboyu Papatyalar'],
  ['Orhan Pamuk', 'Cevdet Bey ve Oğulları'], ['Mustafa Kutlu', 'Uzun Hikâye'],
  ['Mustafa Necati Sepetçioğlu', 'Kilit'], ['Pınar Kür', 'Yarın Yarın'],
];
const HISTORICAL = [
  ['Malazgirt Savaşı', 1071], ['Miryokefalon Savaşı', 1176], ['Kösedağ Savaşı', 1243],
  ['İstanbul’un Fethi', 1453], ['Çaldıran Savaşı', 1514], ['Preveze Deniz Savaşı', 1538],
  ['Karlofça Antlaşması', 1699], ['Küçük Kaynarca Antlaşması', 1774], ['Sened-i İttifak', 1808],
  ['Tanzimat Fermanı', 1839], ['Islahat Fermanı', 1856],
  ['I. Meşrutiyet', 1876], ['II. Meşrutiyet', 1908], ['Trablusgarp Savaşı', 1911],
  ['I. Balkan Savaşı', 1912], ['Osmanlı Devleti’nin I. Dünya Savaşı’na katılması', 1914],
  ['Çanakkale Savaşları', 1915], ['Mondros Ateşkes Antlaşması', 1918],
  ['Amasya Genelgesi', 1919], ['TBMM’nin açılması', 1920], ['Sakarya Meydan Muharebesi', 1921],
  ['Mudanya Ateşkes Antlaşması', 1922], ['Türkiye Cumhuriyeti’nin ilanı', 1923],
  ['Halifeliğin kaldırılması', 1924], ['Türk Medeni Kanunu’nun kabulü', 1926],
] as const;
const CONCEPTS = [
  ['Teşbih', 'Aralarında ilgi bulunan iki varlıktan zayıf olanı güçlü olana benzetme sanatı.'],
  ['İstiare', 'Benzetmenin temel unsurlarından yalnızca biriyle yapılan söz sanatı.'],
  ['Kinaye', 'Bir sözü hem gerçek hem mecaz anlamı düşündürecek biçimde kullanma.'],
  ['Tezat', 'Birbirine karşıt duygu, düşünce veya kavramları bir arada kullanma.'],
  ['İrsalimesel', 'Anlatımı güçlendirmek için atasözü veya özdeyişten yararlanma.'],
  ['Hüsnütalil', 'Gerçek nedeni bilinen bir olayı güzel ve hayalî bir nedene bağlama.'],
  ['Tevriye', 'Birden fazla anlamı olan sözcüğün uzak anlamını kastederek kullanma.'],
  ['Mecazımürsel', 'Benzetme amacı olmadan bir sözün ilgili başka bir söz yerine kullanılması.'],
  ['Aliterasyon', 'Ünsüz seslerin tekrarıyla ahenk oluşturma.'],
  ['Asonans', 'Ünlü seslerin tekrarıyla ahenk oluşturma.'],
  ['Mübalağa', 'Bir durumu olduğundan çok büyük veya küçük göstererek anlatma.'],
  ['Teşhis', 'İnsan dışındaki varlıklara insana özgü özellikler yükleme.'],
  ['İntak', 'İnsan dışındaki varlıkları konuşturma.'],
  ['Tenasüp', 'Anlamca ilgili sözcükleri bir arada kullanma.'],
  ['Telmih', 'Herkesçe bilinen bir olaya, kişiye veya esere gönderme yapma.'],
  ['Tecahülüarif', 'Bilinen bir gerçeği bilmiyormuş gibi görünerek anlatma.'],
  ['Leffüneşr', 'Birden çok kavramı söyledikten sonra bunlarla ilgili özellikleri sıralama.'],
  ['Cinas', 'Yazılış veya söylenişleri aynı, anlamları farklı sözcükleri kullanma.'],
  ['Seci', 'Düzyazıda cümle veya söz gruplarını uyaklı biçimde bitirme.'],
  ['İstifham', 'Cevap beklemeden soru yoluyla anlatımı güçlendirme.'],
  ['Nida', 'Seslenme sözleriyle duyguyu belirginleştirme.'],
  ['Tariz', 'Bir sözü tersini kastederek ince biçimde iğneleme.'],
  ['Rücu', 'Söylenen sözden dönüyormuş gibi yaparak anlatımı güçlendirme.'],
];
const MAP_POINTS: MapPoint[] = [
  { name: 'İstanbul', x: 14, y: 37 }, { name: 'İzmir', x: 14, y: 67 },
  { name: 'Ankara', x: 48, y: 48 }, { name: 'Antalya', x: 34, y: 84 },
  { name: 'Samsun', x: 63, y: 34 }, { name: 'Trabzon', x: 82, y: 33 },
  { name: 'Diyarbakır', x: 82, y: 64 }, { name: 'Erzurum', x: 83, y: 45 },
  { name: 'Edirne', x: 7, y: 31 }, { name: 'Bursa', x: 20, y: 48 },
  { name: 'Konya', x: 42, y: 62 }, { name: 'Adana', x: 53, y: 76 },
  { name: 'Gaziantep', x: 65, y: 75 }, { name: 'Van', x: 94, y: 62 },
  { name: 'Kars', x: 94, y: 39 }, { name: 'Mersin', x: 42, y: 80 },
];

const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);
const inviteCode = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const todayKey = () => {
  const date = new Date();
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
};
const weekKey = () => {
  const d = new Date();
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day + 3);
  const firstThursday = new Date(d.getFullYear(), 0, 4);
  const week = 1 + Math.round(((d.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getDay() + 6) % 7)) / 7);
  return d.getFullYear() + '-W' + String(week).padStart(2, '0');
};

function buildQuestions(type: GameType, count = 5): GameQuestion[] {
  if (type === 'yazar-eser') {
    return shuffle(WRITERS).slice(0, count).map(([author, work]) => {
      const wrong = shuffle(WRITERS.filter((x) => x[0] !== author).map((x) => x[1])).slice(0, 3);
      const options = shuffle([work, ...wrong]);
      return { prompt: author + ' adlı yazarın eseri hangisidir?', options, correctIndex: options.indexOf(work), explanation: author + ' — ' + work };
    });
  }
  if (type === 'kronoloji') {
    return Array.from({ length: count }, () => {
      const events = shuffle([...HISTORICAL]).slice(0, 4);
      const ordered = [...events].sort((a, b) => a[1] - b[1]);
      const options = events.map((x) => x[0]);
      return {
        prompt: 'Bu dört gelişmeyi en eskiden en yeniye doğru sıralayın.',
        options,
        correctOrder: ordered.map((x) => x[0]),
        explanation: ordered.map((x) => x[0] + ' (' + x[1] + ')').join(' → '),
      };
    });
  }
  if (type === 'kavram') {
    return shuffle(CONCEPTS).slice(0, count).map(([term, definition]) => {
      const wrong = shuffle(CONCEPTS.filter((x) => x[0] !== term).map((x) => x[0])).slice(0, 3);
      const options = shuffle([term, ...wrong]);
      return { prompt: '“' + definition + '” tanımı hangi kavrama aittir?', options, correctIndex: options.indexOf(term), explanation: term + ': ' + definition };
    });
  }
  return shuffle(MAP_POINTS).slice(0, count).map((point) => ({
    prompt: 'Harita üzerinde ' + point.name + ' şehrinin bulunduğu konumu seçin.',
    options: MAP_POINTS.map((x) => x.name),
    correctIndex: MAP_POINTS.findIndex((x) => x.name === point.name),
    explanation: point.name + ' şehri haritada işaretlenen konumdadır.',
    map: true,
  }));
}

const GAME_META: Record<GameType, { title: string; description: string; icon: React.ReactNode }> = {
  'yazar-eser': { title: 'Yazar – Eser', description: 'Edebiyat bilgisini eşleştirerek pekiştir.', icon: <BookOpen className="h-5 w-5" /> },
  kronoloji: { title: 'Tarihî Kronoloji', description: 'Tarihî gelişmeleri zaman sırasına yerleştir.', icon: <Globe2 className="h-5 w-5" /> },
  kavram: { title: 'Kavram Avı', description: 'Edebiyat ve düşünce kavramlarının tanımını bul.', icon: <Zap className="h-5 w-5" /> },
  harita: { title: 'Harita Oyunu', description: 'Şematik Türkiye haritasında şehirleri tanı.', icon: <Globe2 className="h-5 w-5" /> },
};

interface SocialHubProps {
  displayName: string;
  examTrack: string;
}

export const SocialHub: React.FC<SocialHubProps> = ({ displayName, examTrack }) => {
  const [tab, setTab] = useState<Tab>('games');
  const [user, setUser] = useState<SocialUser | null>(null);
  const [myProfile, setMyProfile] = useState<PublicProfile | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [username, setUsername] = useState('');
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<PublicProfile[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [friends, setFriends] = useState<PublicProfile[]>([]);
  const [duels, setDuels] = useState<Duel[]>([]);
  const [duelAnswers, setDuelAnswers] = useState<any[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomMembers, setRoomMembers] = useState<any[]>([]);
  const [roomAnswers, setRoomAnswers] = useState<any[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [groupMessages, setGroupMessages] = useState<any[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [postComments, setPostComments] = useState<Record<string, any[]>>({});
  const [points, setPoints] = useState<PointEvent[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [myResults, setMyResults] = useState<any[]>([]);
  const [eventCheckins, setEventCheckins] = useState<string[]>([]);
  const [roomCode, setRoomCode] = useState('');
  const [roomTitle, setRoomTitle] = useState('');
  const [groupTitle, setGroupTitle] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [postText, setPostText] = useState('');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [groupMessage, setGroupMessage] = useState('');
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [gameQuestions, setGameQuestions] = useState<GameQuestion[]>([]);
  const [gameIndex, setGameIndex] = useState(0);
  const [gameChoice, setGameChoice] = useState<number | null>(null);
  const [gameCorrect, setGameCorrect] = useState(0);
  const [gameOrderChoices, setGameOrderChoices] = useState<string[]>([]);
  const [gameOrderResult, setGameOrderResult] = useState<boolean | null>(null);
  const [gameFinished, setGameFinished] = useState(false);
  const [gameSaving, setGameSaving] = useState(false);

  const loadSocial = useCallback(async () => {
    if (!supabase || !user) return;
    const uid = user.id;
    const [
      profileRes, requestRes, duelRes, roomRes, groupRes, postRes,
      pointRes, badgeRes, resultRes, checkinRes,
    ] = await Promise.all([
      supabase.from('profiles').select('user_id,username,display_name,bio').eq('user_id', uid).maybeSingle(),
      supabase.from('netrota_friend_requests').select('*').or('requester_id.eq.' + uid + ',recipient_id.eq.' + uid).order('created_at', { ascending: false }),
      supabase.from('netrota_duels').select('*').or('challenger_id.eq.' + uid + ',opponent_id.eq.' + uid).order('created_at', { ascending: false }).limit(30),
      supabase.from('netrota_competition_rooms').select('*').in('status', ['waiting', 'running']).order('created_at', { ascending: false }).limit(30),
      supabase.from('netrota_study_groups').select('*').eq('is_public', true).order('created_at', { ascending: false }).limit(30),
      supabase.from('community_posts').select('id,author_id,content,like_count,comment_count,created_at').eq('status', 'published').order('created_at', { ascending: false }).limit(30),
      supabase.from('netrota_point_events').select('user_id,points,created_at').order('created_at', { ascending: false }).limit(1000),
      supabase.from('netrota_user_badges').select('badge_key').eq('user_id', uid),
      supabase.from('netrota_game_results').select('game_type,correct_count,total_count,points,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(100),
      supabase.from('netrota_event_checkins').select('event_key,period_key').eq('user_id', uid),
    ]);
    if (profileRes.data) {
      setMyProfile(profileRes.data as PublicProfile);
      setUsername(profileRes.data.username || '');
    }
    if (requestRes.data) setRequests(requestRes.data as FriendRequest[]);
    if (duelRes.data) setDuels(duelRes.data as Duel[]);
    if (roomRes.data) setRooms(roomRes.data as Room[]);
    if (groupRes.data) setGroups(groupRes.data as Group[]);
    if (postRes.data) setPosts(postRes.data as CommunityPost[]);
    if (pointRes.data) setPoints(pointRes.data as PointEvent[]);
    if (badgeRes.data) setBadges(badgeRes.data.map((x: any) => x.badge_key));
    if (resultRes.data) setMyResults(resultRes.data);
    if (checkinRes.data) setEventCheckins(checkinRes.data.map((x: any) => x.event_key + ':' + x.period_key));

    const requestRows = requestRes.data || [];
    const friendIds = requestRows.filter((x: any) => x.status === 'accepted').map((x: any) => x.requester_id === uid ? x.recipient_id : x.requester_id);
    if (friendIds.length) {
      const { data } = await supabase.from('profiles').select('user_id,username,display_name,bio').in('user_id', [...new Set(friendIds)]);
      setFriends((data || []) as PublicProfile[]);
    } else setFriends([]);

    const duelIds = (duelRes.data || []).map((x: any) => x.id);
    if (duelIds.length) {
      const { data } = await supabase.from('netrota_duel_answers').select('duel_id,user_id,question_index,is_correct').in('duel_id', duelIds);
      setDuelAnswers(data || []);
    } else setDuelAnswers([]);

    const roomIds = (roomRes.data || []).map((x: any) => x.id);
    if (roomIds.length) {
      const [{ data: members }, { data: answers }] = await Promise.all([
        supabase.from('netrota_room_members').select('room_id,user_id,score,answered_count').in('room_id', roomIds),
        supabase.from('netrota_room_answers').select('room_id,user_id,question_index,is_correct').in('room_id', roomIds),
      ]);
      setRoomMembers(members || []);
      setRoomAnswers(answers || []);
    } else {
      setRoomMembers([]);
      setRoomAnswers([]);
    }

    const postIds = (postRes.data || []).map((x: any) => x.id);
    if (postIds.length) {
      const [{ data: authorRows }, { data: commentRows }] = await Promise.all([
        supabase.from('profiles').select('user_id,display_name,username').in('user_id', [...new Set((postRes.data || []).map((x: any) => x.author_id))]),
        supabase.from('community_comments').select('id,post_id,author_id,content,created_at').in('post_id', postIds).order('created_at', { ascending: true }),
      ]);
      const names = new Map((authorRows || []).map((x: any) => [x.user_id, x.display_name || x.username]));
      setPosts((postRes.data || []).map((x: any) => ({ ...x, author_name: names.get(x.author_id) || 'Öğrenci' })));
      const commentAuthorIds = [...new Set((commentRows || []).map((x: any) => x.author_id))];
      const { data: commentAuthors } = commentAuthorIds.length
        ? await supabase.from('profiles').select('user_id,display_name,username').in('user_id', commentAuthorIds)
        : { data: [] };
      const commentNames = new Map((commentAuthors || []).map((x: any) => [x.user_id, x.display_name || x.username]));
      const mapped: Record<string, any[]> = {};
      (commentRows || []).forEach((x: any) => {
        mapped[x.post_id] = [...(mapped[x.post_id] || []), { ...x, author_name: commentNames.get(x.author_id) || 'Öğrenci' }];
      });
      setPostComments(mapped);
    } else {
      setPostComments({});
      setPosts([]);
    }

    if (selectedGroup) {
      const { data } = await supabase.from('netrota_study_group_messages').select('id,user_id,content,created_at').eq('group_id', selectedGroup).order('created_at', { ascending: true }).limit(60);
      const ids = [...new Set((data || []).map((x: any) => x.user_id))];
      const { data: messageAuthors } = ids.length
        ? await supabase.from('profiles').select('user_id,display_name,username').in('user_id', ids)
        : { data: [] };
      const messageNames = new Map((messageAuthors || []).map((x: any) => [x.user_id, x.display_name || x.username]));
      setGroupMessages((data || []).map((x: any) => ({ ...x, author_name: messageNames.get(x.user_id) || 'Öğrenci' })));
    }
  }, [user, selectedGroup]);

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (mounted) setUser(data.user ? { id: data.user.id, email: data.user.email } : null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    const currentUser = user;
    if (!client || !currentUser) return;
    void (async () => {
      const fallback = 'nr' + currentUser.id.replace(/-/g, '').slice(0, 10);
      await client.from('profiles').upsert({
        user_id: currentUser.id,
        username: fallback,
        display_name: displayName || 'Öğrenci',
        is_public: true,
      }, { onConflict: 'user_id', ignoreDuplicates: true });
    })();
  }, [user?.id]);

  useEffect(() => {
    void loadSocial();
    const client = supabase;
    const currentUser = user;
    if (!client || !currentUser) return;
    const channel = client.channel('netrota-social-' + currentUser.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_friend_requests' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_duels' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_duel_answers' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_competition_rooms' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_room_members' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_room_answers' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_comments' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_study_group_messages' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_point_events' }, () => { void loadSocial(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'netrota_user_badges' }, () => { void loadSocial(); })
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [loadSocial, user?.id, supabase]);

  const runAction = async (action: () => Promise<void>) => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await action();
      await loadSocial();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'İşlem tamamlanamadı. Tekrar deneyin.');
    } finally {
      setBusy(false);
    }
  };

  const saveUsername = () => runAction(async () => {
    if (!supabase || !user) throw new Error('Önce hesabınıza giriş yapın.');
    const value = username.toLowerCase().trim().replace(/^@/, '');
    if (!/^[a-z0-9][a-z0-9_-]{2,29}$/.test(value)) throw new Error('Kullanıcı adı 3–30 karakter olmalı; küçük harf, sayı, _ ve - kullanılabilir.');
    const { error: updateError } = await supabase.from('profiles').update({ username: value, display_name: displayName || 'Öğrenci' }).eq('user_id', user.id);
    if (updateError) throw updateError;
    setNotice('Kullanıcı adın kaydedildi: @' + value);
  });

  const searchPeople = () => runAction(async () => {
    if (!supabase || !user) throw new Error('Arkadaş aramak için giriş yapmalısın.');
    const value = searchText.trim().replace(/^@/, '');
    if (value.length < 3) throw new Error('En az 3 karakter yaz.');
    const { data, error: queryError } = await supabase.from('profiles')
      .select('user_id,username,display_name,bio').ilike('username', '%' + value + '%').neq('user_id', user.id).eq('is_public', true).limit(12);
    if (queryError) throw queryError;
    setSearchResults((data || []) as PublicProfile[]);
  });

  const sendFriendRequest = (targetId: string) => runAction(async () => {
    if (!supabase || !user) throw new Error('Önce giriş yapın.');
    const { error: insertError } = await supabase.from('netrota_friend_requests').insert({ requester_id: user.id, recipient_id: targetId });
    if (insertError) throw insertError;
    setNotice('Arkadaşlık isteği gönderildi.');
  });

  const respondFriendRequest = (requestId: string, accept: boolean) => runAction(async () => {
    if (!supabase) return;
    const { error: updateError } = await supabase.from('netrota_friend_requests').update({ status: accept ? 'accepted' : 'declined', updated_at: new Date().toISOString() }).eq('id', requestId);
    if (updateError) throw updateError;
    setNotice(accept ? 'Arkadaşlık isteği kabul edildi.' : 'İstek reddedildi.');
  });

  const startDuel = (opponentId: string) => runAction(async () => {
    if (!supabase || !user) throw new Error('Düello başlatmak için giriş yapın.');
    const questions = buildQuestions('yazar-eser', 5);
    const { error: insertError } = await supabase.rpc('netrota_create_duel', {
      p_opponent_id: opponentId,
      p_question_set: questions.map(({ correctIndex: _answer, ...question }) => question),
      p_answer_keys: questions.map((question) => question.correctIndex),
    });
    if (insertError) throw insertError;
    setTab('duels');
    setNotice('Düello daveti gönderildi. Rakibin kabul ettiğinde canlı karşılaşma başlayacak.');
  });

  const acceptDuel = (duelId: string, accept: boolean) => runAction(async () => {
    if (!supabase) return;
    const { error: updateError } = await supabase.from('netrota_duels')
      .update({ status: accept ? 'active' : 'declined' }).eq('id', duelId).eq('status', 'pending');
    if (updateError) throw updateError;
    setNotice(accept ? 'Düello başladı. Beş soruyu aynı oturumda cevaplayın.' : 'Düello daveti reddedildi.');
  });

  const createRoom = () => runAction(async () => {
    if (!supabase || !user) throw new Error('Yarışma odası açmak için giriş yapın.');
    if (roomTitle.trim().length < 3) throw new Error('Oda adı en az 3 karakter olmalı.');
    const questions = buildQuestions('kavram', 5);
    const { error: insertError } = await supabase.rpc('netrota_create_room', {
      p_title: roomTitle.trim(), p_invite_code: inviteCode(), p_max_players: 8,
      p_question_set: questions.map(({ correctIndex: _answer, ...question }) => question),
      p_answer_keys: questions.map((question) => question.correctIndex),
    });
    if (insertError) throw insertError;
    setRoomTitle('');
    setNotice('Oda kuruldu. Davet kodunu arkadaşlarınla paylaş.');
  });

  const joinRoom = () => runAction(async () => {
    if (!supabase || !user) throw new Error('Odaya katılmak için giriş yapın.');
    const code = roomCode.trim().toUpperCase();
    const { data: room, error: roomError } = await supabase.from('netrota_competition_rooms').select('id').eq('invite_code', code).eq('status', 'waiting').maybeSingle();
    if (roomError) throw roomError;
    if (!room) throw new Error('Bu kodla katılabileceğin açık bir oda bulunamadı.');
    const { error: memberError } = await supabase.rpc('netrota_join_room', { p_room_id: room.id });
    if (memberError) throw memberError;
    setRoomCode('');
    setNotice('Yarışma odasına katıldın.');
  });

  const startRoom = (roomId: string) => runAction(async () => {
    if (!supabase) return;
    const { error: startError } = await supabase.rpc('netrota_start_room', { p_room_id: roomId });
    if (startError) throw startError;
    setNotice('Yarışma başladı. Oda üyeleri aynı soruları cevaplayabilir.');
  });

  const createGroup = () => runAction(async () => {
    if (!supabase || !user) throw new Error('Çalışma grubu oluşturmak için giriş yapın.');
    if (groupTitle.trim().length < 3) throw new Error('Grup adı en az 3 karakter olmalı.');
    const code = inviteCode();
    const { data, error: insertError } = await supabase.from('netrota_study_groups').insert({
      title: groupTitle.trim(), description: groupDescription.trim(), owner_id: user.id,
      invite_code: code, is_public: true,
    }).select('id').single();
    if (insertError) throw insertError;
    const { error: memberError } = await supabase.from('netrota_study_group_members').insert({ group_id: data.id, user_id: user.id, role: 'owner' });
    if (memberError) throw memberError;
    setGroupTitle('');
    setGroupDescription('');
    setNotice('Çalışma grubu oluşturuldu. Katılım kodu: ' + code);
  });

  const joinGroup = (groupId: string) => runAction(async () => {
    if (!supabase || !user) throw new Error('Gruba katılmak için giriş yapın.');
    const { error: insertError } = await supabase.from('netrota_study_group_members').insert({ group_id: groupId, user_id: user.id, role: 'member' });
    if (insertError && !insertError.message.includes('duplicate')) throw insertError;
    setSelectedGroup(groupId);
    setNotice('Çalışma grubuna katıldın.');
  });

  const sendGroupMessage = () => runAction(async () => {
    if (!supabase || !user || !selectedGroup) throw new Error('Önce bir çalışma grubu seçin.');
    const content = groupMessage.trim();
    if (!content) return;
    const { error: insertError } = await supabase.from('netrota_study_group_messages').insert({ group_id: selectedGroup, user_id: user.id, content });
    if (insertError) throw insertError;
    setGroupMessage('');
  });

  const createPost = () => runAction(async () => {
    if (!supabase || !user) throw new Error('Toplulukta paylaşım yapmak için giriş yapın.');
    const content = postText.trim();
    if (content.length < 8) throw new Error('Sorunu veya paylaşımını biraz daha açıklayıcı yaz.');
    const { error: insertError } = await supabase.from('community_posts').insert({ author_id: user.id, content, status: 'published' });
    if (insertError) throw insertError;
    setPostText('');
    setNotice('Paylaşım topluluk alanına eklendi.');
  });

  const sendComment = (postId: string) => runAction(async () => {
    if (!supabase || !user) throw new Error('Yanıt yazmak için giriş yapın.');
    const content = (commentDrafts[postId] || '').trim();
    if (!content) return;
    const { error: insertError } = await supabase.from('community_comments').insert({ post_id: postId, author_id: user.id, content });
    if (insertError) throw insertError;
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  });

  const markEvent = (eventKey: string, period: string) => runAction(async () => {
    if (!supabase || !user) throw new Error('Etkinliğe katılmak için giriş yapın.');
    const { error: insertError } = await supabase.from('netrota_event_checkins').insert({ user_id: user.id, event_key: eventKey, period_key: period });
    if (insertError && !insertError.message.includes('duplicate')) throw insertError;
    setNotice('Etkinlik görev listene eklendi.');
  });

  const submitDuelAnswer = (duel: Duel, index: number, choice: number) => runAction(async () => {
    if (!supabase) return;
    const { error: rpcError } = await supabase.rpc('netrota_submit_duel_answer', {
      p_duel_id: duel.id, p_question_index: index, p_selected_index: choice,
    });
    if (rpcError) throw rpcError;
    setNotice('Yanıtın kaydedildi; rakibinin cevabı gerçek zamanlı olarak yansıyacak.');
  });

  const submitRoomAnswer = (room: Room, index: number, choice: number) => runAction(async () => {
    if (!supabase) return;
    const { error: rpcError } = await supabase.rpc('netrota_submit_room_answer', {
      p_room_id: room.id, p_question_index: index, p_selected_index: choice,
    });
    if (rpcError) throw rpcError;
    setNotice('Yanıt yarışma odasına kaydedildi.');
  });

  const startGame = (type: GameType) => {
    const questions = buildQuestions(type);
    setActiveGame(type);
    setGameQuestions(questions);
    setGameIndex(0);
    setGameChoice(null);
    setGameOrderChoices(type === 'kronoloji' ? (questions[0]?.options ?? []) : []);
    setGameOrderResult(null);
    setGameCorrect(0);
    setGameFinished(false);
  };

  const finishGame = async (correct: number) => {
    setGameSaving(true);
    let pointsEarned = correct * 10 + 5;
    if (user && supabase) {
      const { data, error: rpcError } = await supabase.rpc('netrota_record_game_result', {
        p_game_type: activeGame, p_session_id: crypto.randomUUID(), p_correct: correct, p_total: gameQuestions.length,
      });
      if (rpcError) setError('Oyun bitti ancak puan buluta kaydedilemedi: ' + rpcError.message);
      else pointsEarned = Number((data as any)?.points ?? pointsEarned);
      await loadSocial();
    } else {
      setNotice('Oyun tamamlandı. Hesabına giriş yaptığında XP ve liderlik tablosu ilerlemen kaydedilir.');
    }
    setGameCorrect(correct);
    setGameFinished(true);
    setNotice('Oyun tamamlandı: ' + correct + '/' + gameQuestions.length + ' doğru · +' + pointsEarned + ' XP');
    setGameSaving(false);
  };

  const moveGameOrderChoice = (index: number, direction: -1 | 1) => {
    setGameOrderChoices((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const nextGameQuestion = () => {
    const question = gameQuestions[gameIndex];
    if (activeGame === 'kronoloji' ? gameOrderResult === null : gameChoice === null) return;
    const answeredCorrectly = activeGame === 'kronoloji'
      ? gameOrderResult === true
      : gameChoice === (question.correctIndex ?? -1);
    const correct = gameCorrect + (answeredCorrectly ? 1 : 0);
    if (gameIndex + 1 >= gameQuestions.length) {
      void finishGame(correct);
    } else {
      const nextIndex = gameIndex + 1;
      setGameCorrect(correct);
      setGameIndex(nextIndex);
      setGameChoice(null);
      setGameOrderChoices(activeGame === 'kronoloji' ? gameQuestions[nextIndex].options : []);
      setGameOrderResult(null);
    }
  };

  const myScore = useMemo(() => points.filter((x) => x.user_id === user?.id).reduce((sum, x) => sum + x.points, 0), [points, user?.id]);
  const dailyGames = myResults.filter((x) => x.created_at?.slice(0, 10) === todayKey()).length;
  const weeklyGames = myResults.filter((x) => new Date(x.created_at) >= new Date(Date.now() - 7 * 86400000)).length;

  const memberName = (id: string) => id === user?.id ? (myProfile?.display_name || displayName || 'Sen') : (friends.find((x) => x.user_id === id)?.display_name || friends.find((x) => x.user_id === id)?.username || 'Öğrenci');
  const incoming = requests.filter((x) => x.status === 'pending' && x.recipient_id === user?.id);
  const outgoing = requests.filter((x) => x.status === 'pending' && x.requester_id === user?.id);
  const myDuels = duels.filter((x) => x.challenger_id === user?.id || x.opponent_id === user?.id);
  const currentGame = gameQuestions[gameIndex];

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'games', label: 'Oyunlar', icon: <Gamepad2 className="h-4 w-4" /> },
    { id: 'friends', label: 'Arkadaşlar', icon: <Users className="h-4 w-4" /> },
    { id: 'duels', label: 'Düellolar', icon: <Swords className="h-4 w-4" /> },
    { id: 'rooms', label: 'Yarışma odaları', icon: <UsersRound className="h-4 w-4" /> },
    { id: 'leaderboard', label: 'Liderlik', icon: <Trophy className="h-4 w-4" /> },
    { id: 'groups', label: 'Çalışma grupları', icon: <UsersRound className="h-4 w-4" /> },
    { id: 'community', label: 'Topluluk', icon: <MessageCircle className="h-4 w-4" /> },
    { id: 'events', label: 'Etkinlikler', icon: <Award className="h-4 w-4" /> },
  ];

  const [weeklyRanks, setWeeklyRanks] = useState<any[]>([]);
  const [monthlyRanks, setMonthlyRanks] = useState<any[]>([]);
  const [boardPeriod, setBoardPeriod] = useState<'weekly' | 'monthly'>('weekly');
  useEffect(() => {
    if (!supabase || !user) {
      setWeeklyRanks([]);
      setMonthlyRanks([]);
      return;
    }
    let active = true;
    void (async () => {
      const [weeklyResult, monthlyResult] = await Promise.all([
        supabase.rpc('netrota_get_leaderboard', { p_days: 7 }),
        supabase.rpc('netrota_get_leaderboard', { p_days: 30 }),
      ]);
      if (weeklyResult.error) throw weeklyResult.error;
      if (monthlyResult.error) throw monthlyResult.error;
      const weeklyRows = weeklyResult.data || [];
      const monthlyRows = monthlyResult.data || [];
      const ids = [...new Set([...weeklyRows, ...monthlyRows].map((row: any) => row.user_id))];
      const { data: profiles, error: profileError } = ids.length
        ? await supabase.from('profiles').select('user_id,username,display_name').in('user_id', ids)
        : { data: [], error: null };
      if (profileError) throw profileError;
      const profileMap = new Map((profiles || []).map((profile: any) => [profile.user_id, profile]));
      const mapRows = (rows: any[]) => rows.map((row: any) => ({
        id: row.user_id,
        score: Number(row.total_points),
        name: profileMap.get(row.user_id)?.display_name || profileMap.get(row.user_id)?.username || 'Öğrenci',
        username: profileMap.get(row.user_id)?.username || '',
      }));
      if (active) {
        setWeeklyRanks(mapRows(weeklyRows));
        setMonthlyRanks(mapRows(monthlyRows));
      }
    })().catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Liderlik tablosu yüklenemedi.');
    });
    return () => { active = false; };
  }, [user?.id, points]);
  const playerDuel = (duel: Duel) => {
    const isPlayer = duel.challenger_id === user?.id || duel.opponent_id === user?.id;
    if (!isPlayer) return null;
    const ownAnswers = duelAnswers.filter((x) => x.duel_id === duel.id && x.user_id === user?.id);
    const nextIndex = duel.question_set.findIndex((_x, i) => !ownAnswers.some((a) => a.question_index === i));
    const otherId = duel.challenger_id === user?.id ? duel.opponent_id : duel.challenger_id;
    const otherAnswers = duelAnswers.filter((x) => x.duel_id === duel.id && x.user_id === otherId);
    if (duel.status === 'completed' || nextIndex < 0) return <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">Sen {ownAnswers.filter((x) => x.is_correct).length}/{duel.question_set.length} doğru · Rakibin {otherAnswers.filter((x) => x.is_correct).length}/{duel.question_set.length} doğru. Sonuç: {duel.status === 'completed' ? (duel.winner_id === user?.id ? 'Kazandın!' : duel.winner_id ? 'Rakibin kazandı.' : 'Berabere.') : 'Rakibin tamamlaması bekleniyor.'}</div>;
    if (duel.status !== 'active') return null;
    const q = duel.question_set[nextIndex];
    return <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/20"><div className="mb-2 text-xs font-semibold text-blue-700 dark:text-blue-300">Soru {nextIndex + 1}/{duel.question_set.length} · {ownAnswers.length} cevaplandı</div><p className="mb-3 text-sm font-semibold">{q.prompt}</p><div className="grid gap-2 sm:grid-cols-2">{q.options.map((option, i) => <button key={option} onClick={() => void submitDuelAnswer(duel, nextIndex, i)} disabled={busy} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900">{option}</button>)}</div><p className="mt-2 text-xs text-slate-500">Rakip cevapları geldikçe skor canlı güncellenir.</p></div>;
  };

  const playerRoom = (room: Room) => {
    if (room.status !== 'running' || !user) return null;
    const ownAnswers = roomAnswers.filter((x) => x.room_id === room.id && x.user_id === user.id);
    const nextIndex = room.question_set.findIndex((_x, i) => !ownAnswers.some((a) => a.question_index === i));
    if (nextIndex < 0) return <div className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">Sorular tamamlandı. Skorun: {ownAnswers.filter((x) => x.is_correct).length}/{room.question_set.length}. Diğer oyuncuların tamamlaması bekleniyor.</div>;
    const q = room.question_set[nextIndex];
    return <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/20"><div className="mb-2 text-xs font-semibold text-blue-700 dark:text-blue-300">Soru {nextIndex + 1}/{room.question_set.length}</div><p className="mb-3 text-sm font-semibold">{q.prompt}</p><div className="grid gap-2 sm:grid-cols-2">{q.options.map((option, i) => <button key={option} onClick={() => void submitRoomAnswer(room, nextIndex, i)} disabled={busy} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900">{option}</button>)}</div></div>;
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 p-5 text-white sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200"><Trophy className="h-4 w-4" /> NetRota Arena</div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Birlikte öğren, yarışarak geliş.</h1>
            <p className="mt-2 text-sm leading-6 text-blue-100">Canlı düellolar, çok oyunculu odalar, çalışma grupları ve bilgi oyunları tek alanda. Kazandığın XP, haftalık ve aylık sıralamana yansır.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[250px]">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3"><div className="text-xs text-blue-200">Toplam XP</div><div className="mt-1 text-2xl font-bold tabular-nums">{myScore}</div></div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3"><div className="text-xs text-blue-200">Kazanılan rozet</div><div className="mt-1 text-2xl font-bold tabular-nums">{badges.length}</div></div>
          </div>
        </div>
      </section>

      {!user && (
        <section className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100 sm:flex-row sm:items-center sm:justify-between">
          <div><strong>Çevrimiçi özellikler için giriş gerekli.</strong><p className="mt-1">Oyunları misafir olarak deneyebilirsin. Arkadaşlar, canlı düellolar, odalar ve liderlik tablosu için Kullanıcı Paneli’nden hesabına giriş yap.</p></div>
          <ShieldCheck className="h-6 w-6 shrink-0" />
        </section>
      )}

      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">{notice}</div>}
      {error && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">{error}</div>}

      <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Sosyal alan sekmeleri">
        {tabs.map((item) => <button key={item.id} onClick={() => setTab(item.id)} className={'flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ' + (tab === item.id ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300')} >{item.icon}{item.label}</button>)}
      </nav>

      {tab === 'games' && (
        <div className="space-y-5">
          {!activeGame ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {(Object.keys(GAME_META) as GameType[]).map((type) => <button key={type} onClick={() => startGame(type)} className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111A2E]"><div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">{GAME_META[type].icon}</div><div className="font-semibold text-slate-900 dark:text-white">{GAME_META[type].title}</div><p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">{GAME_META[type].description}</p><div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-300">Oyunu başlat <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></div></button>)}
              </div>
              <section className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Günlük görevler</h2><div className="mt-4 space-y-3"><TaskRow title="En az bir mini oyunu tamamla" progress={Math.min(1, dailyGames)} target={1} /><TaskRow title="Haftalık dört oyun oturumuna ulaş" progress={Math.min(4, weeklyGames)} target={4} /><TaskRow title="Bir oyunda üç veya daha fazla doğru yap" progress={Math.min(1, myResults.some((x) => x.correct_count >= 3) ? 1 : 0)} target={1} /></div></div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Rozet koleksiyonu</h2><div className="mt-3 grid grid-cols-2 gap-2">{[['first-game','İlk adım','İlk oyunu tamamla'],['100-xp','Yüzlük','100 XP kazan'],['four-games','Dört dörtlük','Dört oyun türünü dene'],['ten-games','İstikrar','10 oyun tamamla']].map(([key,title,desc]) => <div key={key} className={'rounded-lg border p-3 ' + (badges.includes(key) ? 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20' : 'border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-900')}><div className="flex items-center gap-2 text-sm font-semibold"><Award className="h-4 w-4 text-amber-500" />{title}</div><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{desc}</p></div>)}</div></div>
              </section>
            </>
          ) : (
            <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#111A2E]">
              <div className="mb-5 flex items-center justify-between gap-3"><div><div className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">{GAME_META[activeGame].title}</div><h2 className="mt-1 text-xl font-bold">{gameFinished ? 'Oyun tamamlandı' : 'Soru ' + (gameIndex + 1) + ' / ' + gameQuestions.length}</h2></div><button onClick={() => { setActiveGame(null); setGameFinished(false); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700">Oyunlardan çık</button></div>
              {!gameFinished && currentGame && <><div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: ((gameIndex + 1) / gameQuestions.length * 100) + '%' }} /></div><p className="mb-4 text-base font-semibold leading-7">{currentGame.prompt}</p>
                {activeGame === 'kronoloji' ? <div className="mx-auto max-w-xl"><p className="mb-3 text-sm text-slate-500">Okları kullanarak olayları en eskiden en yeniye sırala.</p><div className="space-y-2">{gameOrderChoices.map((event, i) => <div key={event} className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">{i + 1}</span><span className="min-w-0 flex-1 text-sm">{event}</span><div className="flex gap-1"><button onClick={() => moveGameOrderChoice(i, -1)} disabled={i === 0 || gameOrderResult !== null} aria-label="Yukarı taşı" className="rounded-md border border-slate-200 px-2 py-1 text-sm disabled:opacity-30 dark:border-slate-700">↑</button><button onClick={() => moveGameOrderChoice(i, 1)} disabled={i === gameOrderChoices.length - 1 || gameOrderResult !== null} aria-label="Aşağı taşı" className="rounded-md border border-slate-200 px-2 py-1 text-sm disabled:opacity-30 dark:border-slate-700">↓</button></div></div>)}</div><button onClick={() => setGameOrderResult(gameOrderChoices.every((event, i) => event === currentGame.correctOrder?.[i]))} disabled={gameOrderResult !== null} className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Sıralamayı kontrol et</button>{gameOrderResult !== null && <div className={'mt-3 rounded-lg p-3 text-sm ' + (gameOrderResult ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-200')}><strong>{gameOrderResult ? 'Doğru sıralama.' : 'Sıralama doğru değil.'}</strong> {currentGame.explanation}</div>}</div>
                : activeGame === 'harita' ? <div className="mx-auto max-w-xl"><div className="relative aspect-[1.35/1] overflow-hidden rounded-xl border border-sky-200 bg-sky-50 dark:border-sky-950 dark:bg-slate-900"><svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-label="Şematik Türkiye haritası"><polygon points="4,39 11,29 20,25 29,30 38,26 48,34 60,30 69,24 78,29 86,25 96,34 93,44 86,49 88,58 80,67 68,65 60,72 51,68 42,78 31,73 25,83 17,75 21,65 13,59 6,52 3,45" fill="#bfdbfe" stroke="#2563eb" strokeWidth="1.3" /></svg>{MAP_POINTS.map((point, i) => <button key={point.name} onClick={() => setGameChoice(i)} disabled={gameChoice !== null} title={point.name} aria-label={point.name} className={'absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow ' + (gameChoice === i ? (i === currentGame.correctIndex ? 'border-emerald-700 bg-emerald-600 text-white' : 'border-rose-700 bg-rose-600 text-white') : 'border-white bg-blue-700 text-white hover:scale-110')} style={{ left: point.x + '%', top: point.y + '%' }}>{String.fromCharCode(65 + i)}</button>)}</div><div className="mt-2 text-xs text-slate-500">Şematik yerleşim gösterimidir; işaretler şehirlerin yaklaşık konumlarını temsil eder.</div></div>
                : <div className="grid gap-2 sm:grid-cols-2">{currentGame.options.map((option, i) => <button key={option} onClick={() => setGameChoice(i)} disabled={gameChoice !== null} className={'rounded-xl border px-4 py-3 text-left text-sm transition ' + (gameChoice === i ? (i === currentGame.correctIndex ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100' : 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-100') : 'border-slate-200 hover:border-blue-400 dark:border-slate-700')}>{option}</button>)}</div>}
                {gameChoice !== null && <div className={'mt-4 rounded-lg p-3 text-sm ' + (gameChoice === currentGame.correctIndex ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-200')}><strong>{gameChoice === currentGame.correctIndex ? 'Doğru cevap.' : 'Bu kez olmadı.'}</strong> {currentGame.explanation}</div>}
                <div className="mt-5 flex justify-end"><button onClick={nextGameQuestion} disabled={(activeGame === 'kronoloji' ? gameOrderResult === null : gameChoice === null) || gameSaving} className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40">{gameIndex + 1 === gameQuestions.length ? 'Sonuçları tamamla' : 'Sonraki soru'} <ChevronRight className="h-4 w-4" /></button></div>
              </>}
              {gameFinished && <div className="py-8 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><Trophy className="h-8 w-8" /></div><div className="mt-4 text-3xl font-bold tabular-nums">{gameCorrect}/{gameQuestions.length}</div><p className="mt-1 text-sm text-slate-500">Doğru cevap</p><div className="mt-5 flex justify-center gap-3"><button onClick={() => activeGame && startGame(activeGame)} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Yeniden oyna</button><button onClick={() => setActiveGame(null)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700">Oyunlara dön</button></div></div>}
            </section>
          )}
        </div>
      )}

      {tab === 'friends' && <section className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><div><h2 className="font-semibold">Arkadaş bul</h2><p className="mt-1 text-sm text-slate-500">Kullanıcı adıyla ara; istek gönder ve kabul edildiğinde düello başlat.</p></div><div className="flex gap-2"><input value={searchText} onChange={(e) => setSearchText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void searchPeople()} placeholder="@kullaniciadi" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><button onClick={() => void searchPeople()} disabled={busy || !user} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Ara</button></div>{searchResults.map((person) => <div key={person.user_id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800"><div className="min-w-0"><div className="truncate text-sm font-semibold">{person.display_name}</div><div className="text-xs text-slate-500">@{person.username}</div></div><button onClick={() => void sendFriendRequest(person.user_id)} disabled={busy} className="shrink-0 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 dark:border-blue-900 dark:text-blue-300">İstek gönder</button></div>)}</div>
        <div className="space-y-4"><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Profil kullanıcı adın</h2><p className="mt-1 text-sm text-slate-500">Diğer öğrencilerin seni bulabilmesi için benzersiz kullanıcı adını belirle.</p><div className="mt-3 flex gap-2"><div className="flex min-w-0 flex-1 items-center rounded-lg border border-slate-200 px-3 dark:border-slate-700"><span className="text-slate-400">@</span><input value={username} onChange={(e) => setUsername(e.target.value)} className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none" /></div><button onClick={() => void saveUsername()} disabled={busy || !user} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Kaydet</button></div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Arkadaşların ({friends.length})</h2><div className="mt-3 space-y-2">{friends.length ? friends.map((friend) => <div key={friend.user_id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-900"><div><div className="text-sm font-semibold">{friend.display_name}</div><div className="text-xs text-slate-500">@{friend.username}</div></div><button onClick={() => void startDuel(friend.user_id)} disabled={busy} className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white"><Swords className="h-3.5 w-3.5" /> Düello</button></div>) : <p className="text-sm text-slate-500">Henüz arkadaşın yok. Bir kullanıcı adı arayarak ilk isteği gönder.</p>}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Gelen istekler ({incoming.length})</h2><div className="mt-3 space-y-2">{incoming.map((request) => <div key={request.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-900"><span className="text-xs text-slate-600 dark:text-slate-300">{memberName(request.requester_id)} sana istek gönderdi.</span><div className="flex gap-1"><button onClick={() => void respondFriendRequest(request.id, true)} disabled={busy} className="rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white">Kabul</button><button onClick={() => void respondFriendRequest(request.id, false)} disabled={busy} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700">Reddet</button></div></div>)}{!incoming.length && <p className="text-sm text-slate-500">Bekleyen istek yok.</p>}</div><p className="mt-3 text-xs text-slate-400">Gönderilen istek: {outgoing.length}</p></div>
        </div>
      </section>}

      {tab === 'duels' && <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><div><h2 className="font-semibold">Canlı birebir düello</h2><p className="mt-1 text-sm text-slate-500">Arkadaşlarından birine beş soruluk davet gönder. İkiniz de cevap verdikçe skorlar gerçek zamanlı eşitlenir.</p></div>{myDuels.length ? myDuels.map((duel) => <div key={duel.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex flex-wrap items-center justify-between gap-2"><div><div className="text-sm font-semibold">{memberName(duel.challenger_id)} <span className="text-slate-400">vs</span> {memberName(duel.opponent_id)}</div><div className="mt-1 text-xs text-slate-500">Durum: {duel.status === 'pending' ? 'Davet bekliyor' : duel.status === 'active' ? 'Canlı' : duel.status === 'completed' ? 'Tamamlandı' : 'Reddedildi'}</div></div><div className="text-sm font-bold tabular-nums">{duel.challenger_score} – {duel.opponent_score}</div></div>{duel.status === 'pending' && duel.opponent_id === user?.id && <div className="mt-3 flex gap-2"><button onClick={() => void acceptDuel(duel.id, true)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">Düelloyu kabul et</button><button onClick={() => void acceptDuel(duel.id, false)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700">Reddet</button></div>}{playerDuel(duel)}</div>) : <p className="text-sm text-slate-500">Henüz düello yok. Arkadaşlar sekmesinden bir arkadaşına meydan okuyabilirsin.</p>}</section>}

      {tab === 'rooms' && <section className="space-y-5"><div className="grid gap-4 lg:grid-cols-2"><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Yeni yarışma odası</h2><p className="mt-1 text-sm text-slate-500">En fazla 8 öğrencilik bir oda oluştur; kodu paylaş ve en az iki kişiyle başlat.</p><input value={roomTitle} onChange={(e) => setRoomTitle(e.target.value)} placeholder="Örn. TYT akşam ligi" className="mt-3 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><button onClick={() => void createRoom()} disabled={busy || !user} className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Plus className="h-4 w-4" /> Oda oluştur</button></div><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Davet koduyla katıl</h2><p className="mt-1 text-sm text-slate-500">Arkadaşının paylaştığı altı karakterli kodu gir.</p><div className="mt-3 flex gap-2"><input value={roomCode} onChange={(e) => setRoomCode(e.target.value.toUpperCase())} maxLength={6} placeholder="ABC123" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm uppercase dark:border-slate-700" /><button onClick={() => void joinRoom()} disabled={busy || !user} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Katıl</button></div></div></div>
        <div className="space-y-3">{rooms.map((room) => { const members = roomMembers.filter((x) => x.room_id === room.id); const myMember = members.some((x) => x.user_id === user?.id); return <div key={room.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111A2E]"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="font-semibold">{room.title}</div><div className="mt-1 text-xs text-slate-500">Kod: <strong className="font-mono tracking-widest">{room.invite_code}</strong> · {members.length}/{room.max_players} oyuncu · {room.status === 'waiting' ? 'Oyuncu bekliyor' : 'Yarışma sürüyor'}</div></div><div className="flex gap-2">{!myMember && room.status === 'waiting' && <button onClick={() => { setRoomCode(room.invite_code); const client = supabase; const currentUser = user; if (!client || !currentUser) return; void runAction(async () => { const { error: e } = await client.rpc('netrota_join_room', { p_room_id: room.id }); if (e) throw e; }); }} disabled={busy || !user} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 dark:border-blue-900 dark:text-blue-300">Katıl</button>}{room.host_id === user?.id && room.status === 'waiting' && <button onClick={() => void startRoom(room.id)} disabled={busy || members.length < 2} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40">Başlat</button>}</div></div>{playerRoom(room)}{room.status === 'running' && <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">{members.map((member) => <span key={member.user_id} className="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">{memberName(member.user_id)} · {member.score} puan</span>)}</div>}</div>; })}{!rooms.length && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">Açık bir oda yok. İlk odayı sen kur.</p>}</div>
      </section>}

      {tab === 'leaderboard' && <section className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Öğrenci liderlik tablosu</h2><p className="mt-1 text-sm text-slate-500">Tamamlanan mini oyunlardan kazanılan XP ile hesaplanır.</p></div><div className="flex rounded-lg border border-slate-200 p-1 dark:border-slate-700"><button onClick={() => setBoardPeriod('weekly')} className={'rounded-md px-3 py-1.5 text-xs font-semibold ' + (boardPeriod === 'weekly' ? 'bg-blue-700 text-white' : 'text-slate-500')}>Haftalık</button><button onClick={() => setBoardPeriod('monthly')} className={'rounded-md px-3 py-1.5 text-xs font-semibold ' + (boardPeriod === 'monthly' ? 'bg-blue-700 text-white' : 'text-slate-500')}>Aylık</button></div></div><div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111A2E]">{(boardPeriod === 'weekly' ? weeklyRanks : monthlyRanks).map((row, i) => <div key={row.id} className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-0 dark:border-slate-800"><div className={'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ' + (i === 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>{i === 0 ? <Crown className="h-4 w-4" /> : i + 1}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{row.name}{row.id === user?.id ? ' (Sen)' : ''}</div><div className="text-xs text-slate-500">@{row.username}</div></div><div className="font-mono text-sm font-bold tabular-nums">{row.score} XP</div></div>)}{!(boardPeriod === 'weekly' ? weeklyRanks : monthlyRanks).length && <p className="p-6 text-center text-sm text-slate-500">Bu dönemde henüz puan yok. İlk oyunu tamamlayan sen ol.</p>}</div></section>}

      {tab === 'groups' && <section className="space-y-5"><div className="grid gap-4 lg:grid-cols-2"><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Çalışma grubu oluştur</h2><input value={groupTitle} onChange={(e) => setGroupTitle(e.target.value)} placeholder="Grup adı" className="mt-3 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><textarea value={groupDescription} onChange={(e) => setGroupDescription(e.target.value)} placeholder="Hedef, ders ve çalışma düzeni" rows={3} className="mt-2 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><button onClick={() => void createGroup()} disabled={busy || !user} className="mt-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Grup oluştur</button></div><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Çalışma grupları</h2><p className="mt-1 text-sm text-slate-500">Açık gruplara katıl, ortak çalışma sohbetinde hedeflerini paylaş.</p><div className="mt-3 space-y-2">{groups.map((group) => <div key={group.id} className="rounded-lg border border-slate-100 p-3 dark:border-slate-800"><div className="font-semibold text-sm">{group.title}</div><p className="mt-1 text-xs text-slate-500">{group.description || 'Açıklama eklenmemiş.'}</p><div className="mt-2 flex flex-wrap gap-2"><button onClick={() => void joinGroup(group.id)} disabled={busy || !user} className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:border-blue-900 dark:text-blue-300">Gruba katıl</button><button onClick={() => void joinGroup(group.id)} disabled={busy || !user} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold dark:bg-slate-800">Katıl ve sohbeti aç</button><span className="self-center font-mono text-[10px] text-slate-400">Kod: {group.invite_code}</span></div></div>)}{!groups.length && <p className="text-sm text-slate-500">Henüz açık grup yok.</p>}</div></div></div>
        {selectedGroup && <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Grup çalışma akışı</h2><button onClick={() => setSelectedGroup('')} className="text-xs text-slate-500">Kapat</button></div><div className="max-h-72 space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-3 dark:bg-slate-900">{groupMessages.map((message) => <div key={message.id} className="rounded-lg bg-white p-3 text-sm dark:bg-slate-800"><div className="mb-1 text-xs font-semibold text-blue-700 dark:text-blue-300">{message.author_name}</div>{message.content}</div>)}{!groupMessages.length && <p className="text-sm text-slate-500">Henüz mesaj yok. İlk çalışma notunu paylaş.</p>}</div><div className="mt-3 flex gap-2"><input value={groupMessage} onChange={(e) => setGroupMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void sendGroupMessage()} placeholder="Çalışma mesajı..." className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><button onClick={() => void sendGroupMessage()} disabled={busy} className="rounded-lg bg-blue-700 px-3 py-2 text-white"><Send className="h-4 w-4" /></button></div></div>}
      </section>}

      {tab === 'community' && <section className="space-y-4"><div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><h2 className="font-semibold">Soru ve paylaşım alanı</h2><p className="mt-1 text-sm text-slate-500">Çözemediğin soruyu, yöntemini veya çalışma önerini toplulukla paylaş.</p><textarea value={postText} onChange={(e) => setPostText(e.target.value)} rows={3} placeholder="Sorunu veya paylaşımını yaz..." className="mt-3 w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><button onClick={() => void createPost()} disabled={busy || !user} className="mt-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Paylaş</button></div><div className="space-y-3">{posts.map((post) => <article key={post.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E]"><div className="flex items-center justify-between gap-3"><div className="text-sm font-semibold">{post.author_name}</div><div className="text-xs text-slate-400">{new Date(post.created_at).toLocaleString('tr-TR')}</div></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6">{post.content}</p><div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><MessageCircle className="h-3.5 w-3.5" />{(postComments[post.id] || []).length} yanıt</div><div className="mt-3 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">{(postComments[post.id] || []).map((comment) => <div key={comment.id} className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900"><span className="mr-2 text-xs font-semibold text-blue-700 dark:text-blue-300">{comment.author_name}</span>{comment.content}</div>)}</div><div className="mt-3 flex gap-2"><input value={commentDrafts[post.id] || ''} onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))} placeholder="Yanıt yaz..." className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" /><button onClick={() => void sendComment(post.id)} disabled={busy || !user} className="rounded-lg bg-slate-900 px-3 py-2 text-white dark:bg-blue-700"><Send className="h-4 w-4" /></button></div></article>)}{!posts.length && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">Henüz paylaşım yok. İlk soruyu sen sor.</p>}</div></section>}

      {tab === 'events' && <section className="space-y-4"><div><h2 className="font-semibold">Günlük ve haftalık eğitim etkinlikleri</h2><p className="mt-1 text-sm text-slate-500">Tekrarlanan topluluk görevlerine katıl ve çalışma rutinini koru.</p></div>{[{ key: 'daily-quiz', period: todayKey(), title: 'Günün 5 sorusu', cadence: 'Her gün', desc: 'Beş soruluk mini oyunlardan birini tamamla ve günlük hedefini işaretle.' }, { key: 'weekly-history', period: weekKey(), title: 'Haftalık kronoloji ligi', cadence: 'Her hafta', desc: 'Tarihî olayları sırala; haftalık puan tablosunda yüksel.' }, { key: 'weekly-literature', period: weekKey(), title: 'Yazar–eser maratonu', cadence: 'Her hafta', desc: 'Edebiyat eşleştirmelerinde doğruluk oranını geliştir.' }, { key: 'weekly-map', period: weekKey(), title: 'Harita keşif görevi', cadence: 'Her hafta', desc: 'Türkiye haritasındaki şehirleri konumlarıyla öğren.' }].map((event) => <div key={event.key} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111A2E] sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold uppercase text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">{event.cadence}</span><h3 className="font-semibold">{event.title}</h3></div><p className="mt-2 text-sm text-slate-500">{event.desc}</p></div><button onClick={() => void markEvent(event.key, event.period)} disabled={!user || busy || eventCheckins.includes(event.key + ':' + event.period)} className="shrink-0 rounded-lg border border-blue-200 px-4 py-2 text-xs font-semibold text-blue-700 disabled:opacity-40 dark:border-blue-900 dark:text-blue-300">{eventCheckins.includes(event.key + ':' + event.period) ? 'Görev listende' : 'Etkinliğe katıl'}</button></div>)}</section>}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-400 dark:border-slate-800"><span>{myProfile ? '@' + myProfile.username : examTrack + ' · Öğrenme topluluğu'}</span><button onClick={() => void loadSocial()} disabled={!user || busy} className="inline-flex items-center gap-1 hover:text-blue-600"><RefreshCw className="h-3.5 w-3.5" /> Verileri yenile</button></div>
    </div>
  );
};

const TaskRow: React.FC<{ title: string; progress: number; target: number }> = ({ title, progress, target }) => (
  <div><div className="mb-1 flex justify-between gap-2 text-xs"><span>{title}</span><span className="font-mono text-slate-500">{progress}/{target}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-emerald-500" style={{ width: (progress / target * 100) + '%' }} /></div></div>
);
