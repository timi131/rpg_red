function basicFigure(code){
 const race=Math.floor(code/3),tier=code%3,p=PEOPLES[race];
 const wings='<path d="M44 52Q8 5 3 17L13 51 5 43Q8 70 43 75M60 51L92 10 97 48 92 41 85 68 58 74Z"/>';
 const elites=[
  wings+'<path fill="#f6d587" d="M26 86Q15 57 48 51L52 22 68 10 77 26 94 32 75 44 68 83 54 87 53 73 41 73 38 88Z"/><path fill="white" d="M43 45L54 17 75 17 81 30 68 44 49 55Z"/><path fill="#f5a736" d="M72 28L96 34 74 40Z"/>',
  '<path d="M9 74Q20 48 32 70Q84 93 46 56Q23 37 59 14L86 20 92 35 60 39Q99 89 53 92Z"/><path fill="#4e3782" d="M43 49L17 18 51 27M63 16L75 3 77 21Z"/>',
  '<path fill="#875332" d="M33 66L5 39 13 27 36 44 31 18 63 21 91 8 76 45 90 68 71 74 62 58 71 91 51 87 46 70 39 89 19 92Z"/><path d="M5 32Q4 8 28 14Q48-7 64 13Q90 2 90 32L65 41 35 36Z"/>',
  '<path fill="#894835" d="M20 46L42 22 74 33 72 76 80 90 52 90 46 73 33 90 9 90 20 68Z"/><path d="M4 37L27 25 36 60 9 72ZM68 33L93 38 97 72 74 68ZM33 35L35 10 68 9 73 35Z"/><circle cx="51" cy="53" r="11" fill="#ffda54"/>',
  wings+'<path fill="#bd3e24" d="M5 90L31 63 54 43 49 10 68 21 78 7 80 25 96 42 68 41 74 80 56 92 48 72Z"/><path fill="#ffc654" d="M32 56L21 10 48 43 61 59Z"/>',
  '<path d="M4 38L28 60Q33 5 68 13L91 31 96 50 76 60Q63 91 27 83L8 93 16 70Z"/><path fill="#256578" d="M23 52L17 18 61 13 46 43ZM60 56L35 73 60 79 75 57Z"/><path fill="#ffefbc" d="M78 45L92 42 79 59Z"/>'
 ];
 if(tier===2)return '<svg class="person" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="91" rx="42" ry="6" fill="#0005"/><g stroke="#272431" stroke-width="3" fill="'+p.color+'">'+elites[race]+'<circle cx="'+[67,71,55,56,72,72][race]+'" cy="'+[26,26,46,23,30,33][race]+'" r="4" fill="#fff791"/></g></svg>';
 const crowns=[
  'M24 22L32 5 50 13 69 5 75 22 50 17Z','M25 24L14 3 43 14 54 3 75 24 51 18Z',
  'M26 22L9 6 37 16 59 2 48 17 83 8 70 25Z','M21 25L22 9 31 20 36 5 63 5 70 19 78 7 78 26Z',
  'M19 25L32 6 41 18 53 1 59 18 69 6 76 24Z','M25 25L7 11 28 14 45 4 67 10 84 5 72 22Z'
 ];
 const base=figure(tier?'ranger':'soldier').replaceAll(tier?'#318454':'#245ea2',p.roof).replaceAll('#e9b480',['#dfa677','#9983bd','#fec389','#dc996c','#eb7044','#7bd5cf'][race]);
 const weapon=tier?['M70 50H96','M88 18l9 10-9 10-9-10Z','M89 14Q66 8 83 29Z','M67 44H98V54H67Z','M91 7L99 27 83 31Z','M89 12v22m-7-18 7 14 7-14'][race]:['M86 18L93 0 98 18Z','M75 31L71 5Q86 26 96 16Z','M83 27Q69 15 95 3L97 19Z','M67 12H97V29H67Z','M84 28L70 2 99 25Z','M76 9L84 25 96 10 93 33Z'][race];
 return base.replace('</svg>','<g stroke="#302435" stroke-width="2" fill="'+p.color+'"><path d="'+crowns[race]+'"/><path d="'+weapon+'"/></g></svg>');
}
function citySilhouette(race){
 const p=PEOPLES[race],fill=p.roof;
 const towers=[
  'M-87 0V-83H-65V-116H-24V-162H24V-116H65V-83H87V0Z',
  'M-94 0L-77-171 -49-89 -35-149 -13-94 0-191 28-89 52-163 57-61 89-135 95 0Z',
  'M-85 0Q-33-57-78-116L-31-96 -10-171 15-104 92-160Q38-82 96 0Z',
  'M-107 0V-79H-83V-117H-53V-141H53V-117H83V-79H107V0Z',
  'M-99 0L-105-133 -59-61 -34-168 6-131 43-185 69-89 101-115 84 0Z',
  'M-100 0Q-122-107-61-86Q-94-142 0-180Q95-140 61-84Q120-111 100 0Z'
 ];
 return '<path d="'+towers[race]+'" fill="'+fill+'" stroke="'+p.color+'" stroke-width="4"/>';
}
function roofStyle(race){
 return ['M-27 0L0-57 27 0Z','M-27 0Q-5-9 0-77Q6-12 27 0Z','M-33 0Q-8-4 9-51Q33-18 21 0Z','M-29 0V-24H-18V-14H-7V-24H7V-14H18V-24H29V0Z','M-25 0L-30-45 -12-28 0-64 15-26 22-42 26 0Z','M-25 0Q-41-25 0-54Q41-24 25 0Z'][race];
}
function backdrop(race){
 const motifs=['','<circle cx="699" cy="83" r="38" fill="#403360"/><path d="M0 170L70 47 76 139 109 95 157 205ZM857 201L900 59 913 140 958 88 1000 165V225Z" fill="#33274a"/>',
 '<path fill="#204738" d="M0 0H1000V64Q909 102 877 43Q711 96 646 30Q562 85 438 32Q299 80 172 42Q51 119 0 88Z"/><path stroke="#473b26" stroke-width="32" fill="none" d="M26 254Q112 60 42 0M992 280Q871 159 938 0"/>',
 '<path fill="#474457" stroke="#f4b877" stroke-width="4" d="M0 207V33L90 102 174 18 345 186 207 111 120 192ZM680 209L812 20 875 145 961 30 1000 60V214Z"/>',
 '<path fill="#502633" d="M0 220L194 33H256L412 208Z"/><path stroke="#ff9333" stroke-width="10" fill="none" d="M103 126L207 37 244 38 293 105 270 100 341 191"/>',
 '<path fill="#396f88" d="M0 141Q430 104 1000 141V225H0Z"/><path fill="#fff3ca" d="M116 170L155 113V170ZM161 119L191 166H161ZM724 178L749 125V178Z"/>'];
 return motifs[race];
}
