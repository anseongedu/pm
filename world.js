'use strict';
// 피어나는 날들 • 한 달은 세 칸, 16세 3월부터 스무 번째 생일까지
const LIMIT = 48;
const traits = ['예술','지성','매력','운동'];
const signs = [7,8,6,10];
const shades=['#db806a','#628aba','#c8658f','#479887'];
const parts=['초순','중순','하순'], groups=['학원','알바','바캉스','휴식'];
const times=['봄','여름','가을','겨울'];
const age=m=>16+Math.floor(m/12), month=m=>(m+2)%12+1, season=m=>times[Math.floor(m/3)%4];
const date=m=>age(m)+'세 '+month(m)+'월';
const limit=(x,n=100)=>Math.max(0,Math.min(n,x)), signed=v=>(v>0?'+':'')+v;
const copy=x=>JSON.parse(JSON.stringify(x));
const rooms=['room','valley','trip0','trip1','trip2','trip3'];
const scenery=['장미 다락방','왕도 테라스','산호빛 해변','벚꽃 언덕','단풍 호수','오로라 마을'];
// 번호는 dress<번호>-<옷본>.webp와 대응한다.
const dresses=[
 ['복숭아빛 봄날',0,0,'bond',1],
 ['햇살 사무실',620,0,'work',48],
 ['버터 옐로',170,0,'work',23],
 ['파도에 핀 꽃',265,1,'vac',55],
 ['딸기 한 스푼',340,0,'job:cakes',95],
 ['라일락 편지',295,0,'fee',24],
 ['첫눈의 리본',530,0,'save',6],
 ['별가루 발레',920,2,'stat2',8],
 ['은방울꽃 정원',690,2,'stat0',7],
 ['장미의 대관식',2350,2,'all',7],
 ['성탄절의 소원',620,2,'rest',24],
 ['모란꽃 한복',790,2,'fest',240],
 ['항구의 아침',350,1,'stat3',6],
 ['보랏빛 점성가',880,2,'stat1',8],
 ['들꽃 소풍',520,2,'job:flowers',125],
 ['바람의 지도',770,2,'save',8],
 ['검은 장미',950,2,'work',65],
 ['쇼콜라 티타임',800,2,'job:cakes',160],
 ['나비의 숲',1480,2,'all',5],
 ['은하수의 밤',1970,2,'fest',550],
 ['황금빛 왈츠',2580,2,'work',105],
 ['벚꽃의 여왕',3400,2,'all',10],
 ['자정의 서가',1190,2,'stat1',10],
 ['왕실 사서',590,2,'job:books',125],
 ['크림 라테',610,0,'fee',39],
 ['바다로 가는 길',460,1,'vac',85],
 ['산딸기 체크',390,1,'bond',4],
 ['청사과 산책',320,1,'save',5],
 ['수국 정원',800,1,'stat2',7],
 ['달빛 네이비',660,0,'stat2',6],
 ['라즈베리 리본',360,0,'work',36],
 ['레몬 데이지',410,1,'vac',72]
];
const styles=['데일리','바캉스','동화'];
const items=[
 ['딸기 케이크',65,12,'체력 35 회복','맨 위에 있는 딸기는 아빠 거야!'],
 ['리본 곰인형',100,13,'유대 8 상승','단추라고 부를래. 코가 진짜 단추거든!'],
 ['수채 물감',180,7,'예술 8 상승','해 질 무렵의 보라색을 꼭 그려 보고 싶었어.'],
 ['별자리 도감',180,8,'지성 8 상승','봄에도 겨울 별자리를 볼 수 있대. 새벽에 같이 보자!'],
 ['장미 향수',180,14,'매력 8 상승','첫 꽃이 피던 날, 그 정원 냄새가 나.'],
 ['산책 가방',180,9,'운동 8 상승','도시락은 내가 챙길게. 어디까지 걸어 볼까?'],
 ['황동 망원경',680,15,'모든 수업 성장 +2 · 영구','이제 멀리 있는 것도 우리 방에서 볼 수 있어!'],
 ['달빛 베개',380,11,'휴식 시 체력 +20 · 영구','달 모양이야. 오늘은 하늘로 날아가는 꿈을 꾸겠다!']
];
const activities={};
function act(id,cat,name,bg,pose,k,gain,gold,power,bond,quotes,need=0){
 activities[id]={id,cat,name,bg,pose,k,gain,gold,power,bond,quotes:quotes.split('|'),need};
}
act('paint',0,'그림 교실','place0',2,0,13,-85,-16,0,'그림자에도 색이 있다는 걸 배웠어.|오늘은 창틀 위 고양이가 모델이야.|아빠의 웃는 눈을 제일 잘 그려!');
act('study',0,'왕립 독서실','place5',0,1,13,-70,-14,0,'책 여백에 작은 지도를 그려 뒀어.|세 쪽만 더 읽으면 수수께끼가 풀려.|아빠한테 내고 싶은 문제가 생겼어.');
act('dance',0,'발레 교실','place2',7,2,13,-90,-17,0,'한 바퀴 돌고도 똑바로 설 수 있어!|오늘은 피아노 반주를 따라 춤췄어.|발끝으로 내 이름을 써 봤어.');
act('ride',0,'승마 학교','place3',6,3,14,-85,-19,0,'갈기를 빗어 주니까 코를 비비더라.|처음으로 고삐를 잡고 언덕을 넘었어.|구름이한테 줄 당근을 챙겨야지.');
act('astro',0,'별빛 천문학','place1',8,1,21,-145,-17,0,'서로 다른 두 별이 한 별처럼 보인대.|작은 혜성의 꼬리를 기록했어.',55);
act('sew',0,'드레스 공방','place8',11,0,21,-145,-18,0,'첫 단춧구멍을 내 손으로 냈어.|한 땀씩 수놓은 꽃을 봐 줘!',55);
act('cakes',1,'딸기 카페','place6',1,2,3,122,-23,0,'세 번째 손님은 늘 딸기 쇼트케이크야.|마지막 한 조각까지 다 팔았어!|단골 할머니가 내 이름을 기억해 주셨어.');
act('flowers',1,'꽃가게','place4',4,0,3,110,-20,0,'프리지어와 안개꽃은 참 잘 어울려.|첫 꽃다발 주문을 혼자 완성했어.|꽃을 사러 온 분이 오늘 청혼하신대!');
act('books',1,'헌책방','place5',5,1,3,105,-18,0,'오래된 책에서 네 잎 클로버가 나왔어.|제목을 몰라도 찾아 드릴 수 있어!|아이 손님이 책을 품에 꼭 안고 갔어.');
act('farm',1,'사과 농장','place7',10,3,4,155,-27,0,'사과를 골라 바구니에 가득 담았어.|농장까지 가는 지름길을 알았어.|다음엔 함께 사과잼을 만들어 보자.');
act('tailor',1,'왕실 의상실','place8',11,0,5,218,-23,0,'내가 그린 무늬가 비단에 수놓였어!|오늘은 무도회 드레스의 마지막 단추를 달았어.',75);
act('scope',1,'천문대 조수','place1',8,1,5,210,-22,0,'관측 일지에 내 이름이 실렸어.|밤하늘에도 계절마다 다른 길이 나 있어.',75);
act('stage',1,'왕립 극장','place2',7,2,5,230,-24,0,'한 번 더 춤춰 달라는 소리가 들렸어!|내 자리에 주홍빛 장미가 놓여 있었어.',75);
act('ranch',1,'목장 조련사','place3',6,3,5,245,-26,0,'망아지가 조심스레 다가왔어.|구름이랑 들판을 끝까지 달렸어.',75);
act('sea',2,'산호빛 해변','trip0',10,3,9,-180,82,9,'아빠, 소라를 귀에 대 봐. 집에서도 바다를 들을 수 있어.|아빠랑 만든 모래성이 제일 커!');
act('spring',2,'벚꽃 언덕','trip1',10,2,8,-150,75,8,'머리에 앉은 꽃잎이 나비인 줄 알았어.|다음 봄에도 이 나무 아래로 와요.');
act('lake',2,'단풍 호수','trip2',2,0,9,-165,80,9,'호수 안에는 거꾸로 자라는 나무가 있어.|오늘 주운 잎으로 책갈피를 만들래.');
act('snow',2,'오로라 마을','trip3',8,1,11,-220,100,12,'아빠도 봤어? 밤하늘에 초록 리본이 걸렸어.|눈밭에 우리 발자국이 나란히 찍혔어.');
act('rest',3,'푹 쉬기','room',9,-1,0,0,56,1,'이불이 구름 같아서 한참 뒹굴었어.|아빠가 덮어 준 담요, 알고 있었어.');
act('walk',3,'아빠와 산책','valley',10,-1,0,0,36,5,'같이 걸으면 평소보다 길이 짧아져.|아빠 어릴 적 얘기, 더 해 줘.');
const fairs=[
 ['봄꽃 그림전',0],['별빛 무도회',2],['황금 들판 경주',3],['겨울 독서 퀴즈',1],
 ['작은 연극제',2],['해변 달리기',3],['왕립 학술제',1],['눈꽃 패션쇼',0],
 ['천문 관측 대회',1],['여름 풍경전',0],['가을 음악회',2],['설원 승마제',3],
 ['봄맞이 마라톤',3],['여름 독서 토론',1],['드레스 공모전',0],['졸업 무도회',2]
];
const fair=m=>{const i=Math.min(15,Math.floor(m/3)),[name,k]=fairs[i];return {name,k,goal:42+i*17+Math.floor(i*i*.92),prize:200+25*i,at:i*3+2}};
const fairBgs=['place0','place1','place2','place3'];
function bonus(s,key){const [,,,p,v]=dresses[s.dress];return p===key?v:0}
function effect(i){
 const [,,,p,v]=dresses[i];
 if(p.startsWith('stat'))return traits[+p.slice(4)]+' 수업 성장 +'+v;
 if(p.startsWith('job:'))return activities[p.slice(4)].name+' 급여 +'+v+' G';
 return ({work:'알바비 +',fee:'수강료 −',save:'수업·알바 체력 소모 −',fest:'축제 상금 +',all:'모든 수업 성장 +',rest:'휴식 시 체력 회복 +',bond:'휴식 시 유대 +',vac:'여행비 −'})[p]+v+(['work','fee','fest','vac'].includes(p)?' G':'');
}
function fresh(){
 return {v:3,m:0,gold:500,free:false,energy:100,bond:25,skill:[20,20,20,20],owned:[0],dress:0,bag:[1,0,0,0,0,0,0,0],times:{},trips:[],log:[],wins:0,room:0,fit:0,inactive:0,talked:-1,plan:[null,null,null],last:[],pending:null,end:null,read:false,lifetime:0,photos:[],visited:[]};
}
function calc(s,id){
 const a=activities[id],{cat,k,need}=a, n=s.times[id]||0;
 let {gain,power,gold,bond}=a;
 if(cat===0){gain+=bonus(s,'all')+bonus(s,'stat'+k)+(s.bag[6]?2:0);gold+=bonus(s,'fee')}
 if(cat===1)gold+=Math.min(96,Math.floor(s.skill[k]*.6))+bonus(s,'work')+bonus(s,'job:'+id)+Math.min(5,Math.floor(n/3))*12;
 if(cat===2)gold+=bonus(s,'vac');
 if(cat===3){bond+=bonus(s,'bond');power+=bonus(s,'rest')+(s.bag[7]?20:0)}
 if(cat<2)power=Math.min(-4,power+bonus(s,'save')+Math.min(6,Math.floor(s.skill[3]/45)));
 if(s.free)gold=0;
 const err=need&&s.skill[k]<need?traits[k]+' '+need+' 필요':s.gold+gold<0?(-(s.gold+gold))+' G 부족':s.energy+power<0?'체력 '+(-(s.energy+power))+' 부족':'';
 return {id,k,gain,power,gold,bond,err,word:a.quotes[n%a.quotes.length]};
}
function apply(s,x){
 const a=activities[x.id];s.gold+=x.gold;
 if(a.cat===1)s.lifetime+=x.gold;
 x.power=limit(s.energy+x.power)-s.energy;x.bond=limit(s.bond+x.bond)-s.bond;
 s.energy+=x.power;s.bond+=x.bond;
 if(x.k>=0)s.skill[x.k]+=x.gain;
 s.times[x.id]=(s.times[x.id]||0)+1;
 if(a.cat===2&&!s.trips.includes(a.bg)){s.trips.push(a.bg);x.firstTrip=true}
}
function preview(base,plan=base.plan){
 const s=copy({...base,log:[]}),rows=plan.map(id=>{
  if(!id)return null;
  const x=calc(s,id);if(!x.err)apply(s,x);return x;
 });
 return {s,rows,ok:rows.length===3&&rows.every(r=>r&&!r.err)};
}
function suggest(s){
 const a=[],f=fair(s.m);
 for(let i=0;i<3;i++){
  const t=preview(s,a).s;
  const primary=t.skill[f.k]>=f.goal? (Math.floor(s.m/3)+1)%4:f.k;
  const work=['flowers','books','cakes','farm'][primary],plus=['tailor','scope','stage','ranch'][primary];
  const classId=['paint','study','dance','ride'][primary];
  const options=(i===0||(!t.free&&t.gold<130))?[plus,work,'rest']:[classId,work,'rest'];
  a.push(options.find(id=>!calc(t,id).err));
 }
 return a
}

// [제목, 장면, 본문, 선택들] 효과 값은 능력 4종, 체력, 유대, 골드, 물품 순서.
const stories=[
 ['리본을 단 편지','room','새 학기 첫날, 현관에 연분홍 봉투가 놓였다. 마을 친구들이 같이 동아리를 만들자는데, 뭐라고 답할까?',
  ['초대장에 꽃을 그려 보내자','예쁜 답장 덕에 미술부 친구가 생겼다.',{a:8}],
  ['같이 할 일을 목록으로 써 보자','노트 한 장이 우리 동아리의 첫 회의록이 됐다.',{i:8}]],
 ['바다 유리','trip0','파도에 닳아 모서리가 둥글어진 유리 조각. 빛에 비추니 꼭 작은 바다 같다.',
  ['목걸이로 만들어 선물하기','아빠가 목걸이를 걸고 온 동네를 한 바퀴 돌았다.',{b:6,c:4}],
  ['작은 장터에서 팔기','첫 손님은 바다를 처음 본 여행자였다.',{g:155}]],
 ['길 잃은 작은 말','place3','해가 지기 전 목장 울타리 바깥에서 작은 말 한 마리를 만났다. 다가가면 겁을 먹고 물러선다.',
  ['나란히 천천히 걷기','반 시간쯤 걸으니 말이 손등에 코를 기댔다.',{s:9}],
  ['목장에 가서 주인 찾기','목장지기가 고맙다며 따뜻한 간식을 싸 주었다.',{g:95,item:0}]],
 ['창문의 성에','room','밤새 창문에 하얀 서리가 내렸다. 아빠가 입김을 불어 동그란 창을 만들었다.',
  ['창에 둘의 얼굴 그리기','아빠는 자기 코를 너무 크게 그렸다며 한참 웃었다.',{a:6,b:4}],
  ['서리 무늬 관찰하기','가지를 뻗는 얼음 결정의 모양을 기록했다.',{i:9}]],
 ['연습실 열쇠','place2','선생님이 연습실 열쇠를 맡겼다. 첫 공연을 앞둔 단원들은 모두 긴장한 얼굴이다.',
  ['무대에 먼저 서기','떨리던 목소리가 노래를 부르자 또렷해졌다.',{c:10}],
  ['다 같이 몸풀기','서로의 동작을 따라 하다 보니 긴장이 풀렸다.',{s:6,e:25}]],
 ['자전거가 멈춘 곳','valley','아빠와 오르막을 오르다 자전거 체인이 빠졌다. 언덕 너머엔 한 번도 가 보지 않은 길이 있다.',
  ['체인을 직접 끼워 보기','두 손이 까매졌지만 바퀴는 다시 힘차게 돌았다.',{i:7,s:4}],
  ['자전거를 끌고 함께 걷기','풀숲에서 새끼 고양이 네 마리를 만났다.',{b:8,e:20}]],
 ['낙엽 도서관','place5','헌책방 창고에서 표지 없는 책 한 상자가 나왔다. 버리기엔 소중한 옛이야기가 가득했다.',
  ['잃어버린 표지 그리기','소설 속 지붕과 굴뚝을 그리자 손님들이 몰려왔다.',{a:10}],
  ['저녁 낭독회 열기','지나가던 아이들까지 책방에 들어와 귀를 기울였다.',{c:7,g:100}]],
 ['천문대의 긴 밤','place1','오늘 밤 유성이 쏟아진다는데 구름이 잔뜩 끼었다. 이대로 돌아가기엔 아쉽다.',
  ['해가 뜰 때까지 기록하기','구름이 걷힌 새벽, 초록 꼬리를 남긴 유성을 봤다.',{i:12}],
  ['아빠와 따뜻한 코코아 나누기','각자의 소원을 종이에 써서 컵 밑에 숨겼다.',{b:8,item:0}]],
 ['비밀 정원의 봄','place4','오래 닫혀 있던 정원이 문을 열었다. 잡초 사이로 작은 장미 한 송이가 고개를 내밀었다.',
  ['장미가 자랄 자리 만들기','새 흙과 튼튼한 울타리, 올해는 꽃이 더 필 거야.',{s:12}],
  ['장미의 색을 물감에 담기','분홍에 노랑을 아주 조금 섞으니 같은 색이 됐다.',{a:7,item:2}]],
 ['축제 포스터','place0','마을 축제 포스터를 맡았다. 빈 종이가 유난히 넓어 보인다.',
  ['물감으로 마을 풍경 그리기','사람들이 그림 안에서 자기 집을 찾아냈다.',{a:13}],
  ['주민들의 손글씨 모으기','저마다 다른 글씨가 활짝 핀 꽃처럼 모였다.',{c:8,g:145}]],
 ['두 번째 무대','place2','공연 직전 주연이 목을 다쳤다. 모두들 조용히 다음 말을 기다린다.',
  ['내가 대역을 맡을게','막이 내리고도 한동안 박수 소리가 그치지 않았다.',{c:14}],
  ['대사 없는 춤으로 바꾸기','팔을 뻗는 것만으로도 작별을 전할 수 있었다.',{a:7,s:7}]],
 ['눈 속의 우편함','trip3','눈이 쌓여 우체부가 오지 못했다. 멀리 사는 이웃에게 보낼 카드가 한가득이다.',
  ['썰매에 싣고 배달하기','따뜻한 차와 함께 건네받은 답장으로 썰매가 가득 찼다.',{s:10,g:120}],
  ['아이들과 마을 지도를 그리기','눈이 와도 길을 찾을 수 있는 새 지도가 됐다.',{i:10,c:4}]],
 ['새벽의 약속','valley','동이 트기도 전에 아빠가 운동화 끈을 매고 있다. 요즘 혼자 아침마다 산책을 나가신단다.',
  ['오늘부터 같이 뛰자','다시 해가 뜨기 전에 일어나기로 약속했다.',{s:10,b:6}],
  ['돌아올 때 먹을 아침 차리기','냄비 뚜껑을 여니 두 사람의 안경에 김이 서렸다.',{b:10,e:45}]],
 ['열아홉의 여름','trip0','끝없이 이어진 수평선 앞에서 앞으로 어떤 어른이 되고 싶은지 물었다.',
  ['아직 모르는 것을 배워 갈래','먼 나라의 말부터 배우겠다며 작은 사전을 샀다.',{i:14}],
  ['다른 사람에게 용기를 줄래','먼저 다가가자 해변에 혼자 앉아 있던 아이가 웃었다.',{c:14}]],
 ['마지막 한 땀','place8','졸업을 기념할 옷을 한 벌 만들 수 있게 되었다. 책상 위에는 비단과 오래된 양복 한 벌이 있다.',
  ['내가 꿈꾼 드레스 만들기','네 계절의 꽃을 옷자락에 수놓았다.',{a:15}],
  ['아빠의 오래된 양복 수선하기','안주머니에서 첫 생일날 찍은 사진을 찾았다.',{a:6,b:10}]],
 ['열아홉의 겨울밤','room','봄이 오면 스무 살. 책상 위에 일기장과 오래된 가족사진이 나란히 놓여 있다.',
  ['미래의 나에게 편지 쓰기','몇 번이나 고쳐 쓴 마지막 한 줄. 넌 잘하고 있어.',{i:8,c:8}],
  ['아빠에게 지금 읽어 주기','괜스레 콧등이 빨개진 아빠가 등을 토닥여 주었다.',{b:15,e:50}]]
];
const favors=[
 ['가게 앞 작은 손님','place6','동전 하나를 꼭 쥔 손님이 가장 작은 케이크를 골랐다. 오늘 동생 생일이란다.',['리본을 예쁘게 매 주기','동전만 한 리본을 고이 묶어 주었다.',{a:5,c:3}],['직접 축하 노래 불러 주기','노래를 배운 손님이 콧노래를 부르며 떠났다.',{c:8}]],
 ['새벽 배달','place4','꽃가게에 갑작스레 주문이 몰렸다. 어떤 일을 도울까?',['배달을 맡기','언덕 꼭대기 첫 집까지 달렸다.',{s:5,g:115}],['주문 정리하기','도착할 순서대로 이름표를 달아 두었다.',{i:5,g:115}]],
 ['풍경 소리','trip1','바람이 불 때마다 벚나무에서 종소리가 들렸다. 아빠가 손수 만든 풍경을 걸어 두셨단다.',['나도 하나 만들래','서로 다른 음이 어울려 노래가 됐다.',{a:8,b:3}],['옆에서 잠깐 쉬어 가기','바람이 등을 다독여 주었다.',{b:6,e:30}]],
 ['사과 잼 한 병','place7','못난이 사과 한 바구니가 남았다. 그냥 두면 모두 시들 텐데.',['잼으로 만들어 팔기','포장에 붙인 사과 그림이 인기였다.',{g:195}],['이웃집과 나눠 먹기','저녁엔 문 앞에 파이 한 접시가 돌아와 있었다.',{c:8,item:0}]],
 ['빗속의 강아지','valley','소나기 속에 작은 강아지가 떨고 있다. 목걸이에 집 주소가 적혀 있었다.',['집까지 데려다주기','꼬리가 힘차게 흔들리는 걸 보니 달리길 잘했다.',{s:8,g:95}],['주인이 오도록 편지 보내기','답장과 함께 고마운 마음이 담긴 선물을 받았다.',{i:6,item:1}]],
 ['오래된 배역','place2','무대 의상 안쪽에 배우들의 서명이 가득하다. 그중 하나는 아빠의 이름이다.',['아빠의 첫 공연 얘기 듣기','그날 대사를 다 잊어서 노래를 부르셨다니!',{b:9,c:4}],['연극 대본 빌려 읽기','아빠가 맡은 역할에 새 대사를 적었다.',{i:11}]],
 ['처음 받는 원고료','place5','마을 신문에 짧은 글을 써 달라는 제안이 왔다. 첫 기사의 주인공은 누가 좋을까?',['새벽 시장의 상인들','첫차가 오기 전 시장부터 하루가 시작된다.',{g:180,c:6}],['마을의 오래된 건물','오래전 지도에 남은 이름을 찾아냈다.',{g:180,i:6}]],
 ['한 걸음 앞에서','place3','어린 후배가 처음으로 혼자 말을 타게 됐다. 나도 저렇게 긴장했던 때가 있었다.',['곁에서 같이 달려 주기','서로 웃으며 결승선을 통과했다.',{s:12}],['응원 깃발 그려 주기','깃발에 그린 날개가 바람에 펄럭였다.',{a:9,c:5}]]
];
const effectLabels={a:'예술',i:'지성',c:'매력',s:'운동',b:'유대',e:'체력',g:'골드'};
function applyGift(s,vals){
 for(const [key,val] of Object.entries(vals)){
  if(key==='g')s.gold+=val;
  if(key==='item')s.bag[val]++;
  if(key==='b')s.bond=limit(s.bond+val);
  if(key==='e')s.energy=limit(s.energy+val);
  const k=['a','i','c','s'].indexOf(key);if(k>=0)s.skill[k]+=val;
 }
}
function sceneEvent(m){return m%3===0?stories[m/3]:m%6===1?favors[(m-1)/6]:null}
const endings=[
 ['왕실 의상 디자이너','place8','예술 190 · 옷 12벌 · 재봉 수업과 의상실 합계 6회','첫 컬렉션의 이름은 다락방이에요. 나를 기다리던 옷장 문을 열면 매번 새로운 내가 있었거든요.',s=>s.skill[0]>=190&&s.owned.length>=12&&count(s,'sew','tailor')>=6],
 ['별빛 여행 작가','trip3','지성 160 · 네 곳 여행 · 유대 80','첫 책의 맨 앞장은 빈 곳으로 남겨 둘래요. 다음번엔 아빠가 직접 여행기를 써 주었으면 해요.',s=>s.skill[1]>=160&&s.trips.length===4&&s.bond>=80],
 ['왕립 학교 선생님','place5','모든 능력 180 · 유대 75','가장 느리게 손을 드는 아이를 기다려 줄 거예요. 내가 어렸을 때 아빠가 그랬던 것처럼요.',s=>Math.min(...s.skill)>=180&&s.bond>=75],
 ['왕실 수석 예술가','place2','예술과 매력 각각 240 · 축제 우승 6회','내가 그린 장면 속에서 내가 춤을 춰요. 객석 첫 줄에는 언제나 아빠 자리가 있어요.',s=>s.skill[0]>=240&&s.skill[2]>=240&&s.wins>=6],
 ['왕국의 탐험 기록관','valley','지성과 운동 각각 210 · 바캉스 5회','지도에 없던 길을 걸으며 꼼꼼하게 기록하고 있어요. 작은 길마다 우리가 함께 본 꽃 이름을 붙였어요.',s=>s.skill[1]>=210&&s.skill[3]>=210&&category(s,2)>=5],
 ['숲의 플로리스트','place4','예술 140 · 꽃가게 12회','우리 가게에는 시든 꽃을 다시 그림으로 남기는 작은 공방이 있어요. 첫 전시회에는 아빠가 준 꽃도 걸 거예요.',s=>s.skill[0]>=140&&count(s,'flowers')>=12],
 ['디저트 카페 대표','place6','매력 140 · 딸기 카페 12회','우리 둘이 나눠 먹던 케이크를 첫 메뉴로 정했어요. 창가에는 두 사람이 앉을 자리를 늘 비워 둬요.',s=>s.skill[2]>=140&&count(s,'cakes')>=12],
 ['궁정 화가','place0','예술이 가장 높고 110 이상','왕궁 벽화를 맡았어요. 화려한 왕관보다 햇빛이 비친 다락방의 오후를 먼저 그렸답니다.'],
 ['천문학자','place1','지성이 가장 높고 110 이상','어릴 적 올려다보던 지붕 너머 작은 별을 찾았어요. 밤마다 같은 별을 보며 인사해요.'],
 ['수석 무용수','place2','매력이 가장 높고 110 이상','첫 독무가 끝나고 박수 소리 사이로 아빠의 목소리를 들었어요. 어릴 때 거실에서 춤추던 날과 똑같았어요.'],
 ['승마 교관','place3','운동이 가장 높고 110 이상','겁먹은 아이와 말 옆에서 함께 걷는 게 내 일이 됐어요. 서두르지 않아도 괜찮다는 걸 알려 주고 싶어요.'],
 ['동네 책방 주인','place5','다른 진로 조건 없이 유대 70 이상','우리가 좋아하는 것들로 가득한 책방을 열었어요. 아빠와 보낸 네 해의 일기도 한쪽에 꽂아 두었죠.'],
 ['견습 정원사','trip1','아직 뚜렷한 진로가 없을 때','아직은 하고 싶은 게 많아요. 일단 마을 정원에서 일하며 내 속도로 다음 계절을 기다릴래요.']
];
function count(s,...ids){return ids.reduce((v,id)=>v+(s.times[id]||0),0)}
function category(s,c){return count(s,...Object.keys(activities).filter(k=>activities[k].cat===c))}
function future(s){
 const special=endings.findIndex(e=>e[4]?.(s));
 if(special>=0)return special;
 const max=Math.max(...s.skill);
 return max>=110?7+s.skill.indexOf(max):s.bond>=70?11:12;
}
function finale(s){s.end=future(s);s.read=false}
function finishMonth(base,skip=false,rewards=[]){
 if(base.m>=LIMIT||base.pending!==null)return null;
 const sim=skip?{ok:true,s:copy(base),rows:[]}:preview(base);
 if(!sim.ok)return null;
 const {s,rows}=sim,m=base.m;
 s.log=base.log.slice();
 const rec={m,skip,ids:skip?[]:s.plan.slice(),dress:s.dress,fit:s.fit,stars:rewards.length,bg:s.room};
 if(!skip){
  for(const n of rewards){
   const k=rows[n].k;
   if(k<0)s.bond=limit(s.bond+2);else s.skill[k]+=2;
  }
  s.last=s.plan.slice();
  s.inactive=rows.some(x=>activities[x.id].power<0)?0:s.inactive+1;
  s.fit=s.inactive>=2?1:0;
  if(m%3===2){
   const f=fair(m),win=s.skill[f.k]>=f.goal,prize=win?f.prize+bonus(s,'fest'):60;
   if(win)s.wins++;
   s.gold+=prize;rec.fair={...f,win,prize,value:s.skill[f.k]};
  }
  rec.unlock=rows.filter(r=>r.firstTrip).map(x=>scenery[rooms.indexOf(activities[x.id].bg)]);
  if(sceneEvent(m))s.pending=m;
 }
 if(skip){s.inactive++;s.fit=s.inactive>=2?1:0}
 s.m++;
 if(!skip&&s.m!==LIMIT){
  s.gold+=60;
  if(s.m%12===0){s.gold+=300;s.bond=limit(s.bond+5);rec.birthday=age(s.m)}
 }
 s.plan=[null,null,null];
 rec.stats=s.skill.map((x,i)=>x-base.skill[i]);rec.gold=s.gold-base.gold;rec.bond=s.bond-base.bond;rec.energy=s.energy-base.energy;
 if(s.fit!==base.fit)rec.changed=true;
 s.log.unshift(rec);
 if(s.m===LIMIT)finale(s);
 return s
}
function chooseStory(s,choice){
 if(s.pending===null)return;
 const event=sceneEvent(s.pending),selected=event[choice+3];
 if(!selected)return;
 const rec=s.log[0],before=copy({...s,log:[]});
 applyGift(s,selected[2]);rec.event=[event[0],selected[0],selected[1]];
 rec.stats=rec.stats.map((n,k)=>n+s.skill[k]-before.skill[k]);rec.gold+=s.gold-before.gold;
 rec.bond+=s.bond-before.bond;rec.energy+=s.energy-before.energy;s.pending=null;
}
function price(s,n){return s.free?0:n}
function buyDress(s,n){
 const cost=price(s,dresses[n][1]);
 if(s.owned.includes(n)||cost>s.gold||s.m>=LIMIT)return false;
 s.gold-=cost;s.owned.push(n);s.dress=n;return true;
}
function buyGift(s,n){
 const cost=price(s,items[n][1]);
 if(cost>s.gold||s.m>=LIMIT||(n>=6&&s.bag[n]))return false;
 s.gold-=cost;s.bag[n]++;return true
}
function give(s,n){
 if(!s.bag[n]||n>=6||s.m>=LIMIT||(!n&&s.energy===100)||(n===1&&s.bond===100))return false;
 if(n===0)s.energy=limit(s.energy+35);else if(n===1)s.bond=limit(s.bond+8);else s.skill[n-2]+=8;
 s.bag[n]--;return true;
}

// 기념 스티커. 진행 수치의 합으로 열리며 수령 기록은 해당 회차에 남는다.
const milestones=[
 ['첫 월급',5,'아르바이트 한 번 하기',s=>category(s,1),1,75],
 ['단골의 이름',12,'딸기 카페에서 세 번 일하기',s=>count(s,'cakes'),3,130],
 ['배움의 기쁨',8,'서로 다른 수업 네 가지 듣기',s=>Object.keys(s.times).filter(k=>activities[k]?.cat===0).length,4,160],
 ['나만의 옷장',3,'옷 다섯 벌 모으기',s=>s.owned.length,5,250],
 ['무대의 별',14,'축제에서 세 번 우승하기',s=>s.wins,3,330],
 ['세상 끝까지',10,'네 곳의 바캉스 다녀오기',s=>s.trips.length,4,360],
 ['소중한 마음',6,'아빠와 유대 100 채우기',s=>s.bond,100,400],
 ['꿈꾸는 다락방',0,'옷 열다섯 벌 모으기',s=>s.owned.length,15,680],
 ['모든 계절의 옷',4,'옷 29벌 모으기',s=>s.owned.length,29,1200],
 ['리아의 컬렉션',3,'옷 '+dresses.length+'벌 모두 모으기',s=>s.owned.length,dresses.length,1500]
];
const unlocked=(s,i)=>milestones[i][3](s)>=milestones[i][4];
const hasReward=s=>s.m<LIMIT&&milestones.some((_,i)=>unlocked(s,i)&&!s.visited.includes(i));
function claim(s,i){
 if(!milestones[i]||s.m>=LIMIT||s.visited.includes(i)||!unlocked(s,i))return false;
 s.visited.push(i);s.gold+=milestones[i][5]; return true
}

// 의상 원본 좌표 [너비, 높이, 머리 위, 발끝, 중심축]. 기본 32벌 다음에 성인용 그림이 이어진다.
const altClothes=[29,30,31,12,25,26,27,28];
const artBounds=[
 [[512,1536,26,1517,256],[512,1536,26,1517,256]],
 [[512,1536,27,1516,256],[512,1536,26,1516,256]],
 [[512,1536,20,1512,256],[512,1536,23,1512,256]],
 [[512,1536,26,1509,256],[512,1536,26,1509,256]],
 [[512,1536,26,1517,256],[512,1536,26,1517,256]],
 [[512,1536,26,1509,256],[512,1536,26,1509,256]],
 [[512,1536,27,1514,256],[512,1536,26,1514,256]],
 [[512,1536,25,1515,256],[512,1536,25,1515,256]],
 [[512,1536,27,1516,256],[512,1536,27,1516,256]],
 [[512,1536,27,1516,256],[512,1536,26,1517,256]],
 [[416,624,6,616,236],[416,630,8,621,238]],
 [[434,624,12,614,209],[434,630,12,619,208]],
 [[512,1536,27,1514,256],[512,1536,27,1514,256]],
 [[444,625,2,622,258],[444,629,3,622,259]],
 [[388,625,6,622,185],[388,629,6,622,186]],
 [[422,625,10,623,177],[422,629,11,623,180]],
 [[437,626,4,621,234],[437,628,6,618,235]],
 [[368,626,7,621,181],[368,628,8,619,182]],
 [[449,626,10,621,194],[449,628,11,618,195]],
 [[427,624,6,618,229],[427,630,6,620,229]],
 [[401,624,6,618,195],[401,630,7,620,195]],
 [[426,624,6,618,185],[426,630,8,619,187]],
 [[467,628,9,618,248],[467,626,8,617,249]],
 [[364,628,10,618,161],[364,626,8,617,161]],
 [[423,628,9,621,160],[423,626,8,621,160]],
 [[512,1536,25,1512,256],[512,1536,25,1512,256]],
 [[512,1536,27,1513,256],[512,1536,27,1513,256]],
 [[512,1536,27,1511,239],[512,1536,26,1511,246]],
 [[512,1536,27,1521,248],[512,1536,27,1521,248]],
 [[512,1536,22,1515,247],[512,1536,22,1515,247]],
 [[512,1536,27,1515,256],[512,1536,27,1515,256]],
 [[512,1536,26,1513,256],[512,1536,26,1513,256]],
 [[512,1536,22,1514,247],[512,1536,22,1514,247]],
 [[512,1536,27,1515,256],[512,1536,26,1515,256]],
 [[512,1536,27,1513,256],[512,1536,27,1513,256]],
 [[512,1536,26,1515,256],[512,1536,26,1515,256]],
 [[512,1536,26,1512,256],[512,1536,26,1512,256]],
 [[512,1536,27,1514,256],[512,1536,27,1514,256]],
 [[512,1536,25,1511,246],[512,1536,25,1511,251]],
 [[512,1536,25,1521,235],[512,1536,25,1521,240]]
];
