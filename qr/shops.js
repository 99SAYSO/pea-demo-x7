/* Un commerce = une entrée. Le QR de table pointe vers qr/?s=<id>.
   Chemins relatifs à qr/. m3d = modèle 3D (.glb) ; sans m3d le plat est montré en photo, « scan sur place ». */
/* Adresse du serveur Google Wallet (wallet-worker/), vide tant qu'il n'est pas en ligne. */
window.WALLET_URL="https://habitue-wallet.soundslikesayso.workers.dev";
window.SHOPS={
 starchicken:{
  name:"Star Chicken",city:"Albi",tag:"Tacos & burgers maison",
  logo:"../starchicken/img/logo-t.png",icon:"../starchicken/img/icon-192.png",
  fonts:"family=Anton&family=Manrope:wght@500;600;700;800",
  display:"Anton",body:"Manrope",upper:true,
  c:{bg:"#111110",s1:"#1c1b19",s2:"#2a2926",ac:"#f2be2e",ac2:"#ffd65c",on:"#111110",tx:"#f4efe2",mu:"#8f8a7e"},
  hero:"../starchicken/img/c-tacos.webp",
  rating:{n:"4,2",c:"258"},
  maps:"https://www.google.com/maps/search/?api=1&query=Star+Chicken+13+avenue+G%C3%A9n%C3%A9ral+de+Gaulle+Albi",
  loyalty:{n:10,title:"Star Chicken",titleFont:"Anton",upper:true,reward:"Ton 10e menu tenders offert",sub:"1 tampon par menu acheté",unit:"menus",gift:"ton menu tenders est offert",bg:"#FFD20A",tx:"#14100D",acc:"#14100D",cell:"none",stamp:{type:"img",img:"img/starchicken/plein.svg",rotate:false},stampEmpty:"img/starchicken/vide.svg",giftImg:"img/starchicken/cadeau.svg",rewardBand:{bg:"#E1251B",tx:"#FFD20A",font:"Anton"},deco:"none"},
  dishes:[
   {n:"Tacos Double",d:"2 viandes, frites, sauce fromagère maison, sauce au choix.",p:12.8,img:"../starchicken/img/c-tacos.webp",m3d:"../ag3d/ar/models/tacos.glb",ios:"../ag3d/ar/models/tacos.usdz"},
   {n:"L'Intru",d:"Steak haché 120 g façon bouchère, cheddar, crudités. Pain artisanal.",p:11.2,img:"../starchicken/img/c-intru.webp",m3d:"../golden/ar/models/burger.glb"},
   {n:"Menu Tenders ×5",d:"5 tenders panés aux cornflakes, frites, boisson.",p:14.4,img:"../starchicken/img/c-tenders.webp",m3d:"../golden/ar/models/krousty.glb"},
   {n:"Le Crousty",d:"Filet de dinde pané croustillant, crudités, sauce.",p:10.4,img:"../starchicken/img/c-crousty.webp"},
   {n:"Hot Wingos ×7",d:"7 ailes épicées, frites, boisson.",p:14.4,img:"../starchicken/img/c-wings.webp"},
   {n:"Bucket Duo",d:"12 tenders ou 16 wings, 2 frites, 2 boissons.",p:30.5,img:"../starchicken/img/c-bucket.webp"},
   {n:"L'Américain",d:"Demi-baguette gratinée à l'emmental, viande au choix.",p:10.4,img:"../starchicken/img/c-americain.webp"},
   {n:"Tiramisu spéculos",d:"Tiramisu maison spéculos caramel.",p:5.9,img:"../starchicken/img/c-tiramisu.webp"}]
 },
 bash:{
  name:"BASH",city:"Albi",tag:"Smash × Bao · USA x Asie dans ta box",
  logo:"img/bash/logo.png",icon:"img/bash/icon-192.png",
  fonts:"family=Lilita+One&family=Bungee&family=Manrope:wght@500;600;700;800",
  display:"Lilita One",body:"Manrope",upper:true,photo:true,
  c:{bg:"#141826",s1:"#1e2334",s2:"#2c3247",ac:"#f7b6d3",ac2:"#ffc23a",on:"#141826",tx:"#f6f1ea",mu:"#9aa0b4"},
  hero:"img/bash/hero.jpg",
  rating:{n:"5,0",c:"65"},
  maps:"https://www.google.com/maps?cid=16479190908941098700",
  loyalty:{n:10,reward:"Ton 10e Smash ou Bao offert",sub:"1 tampon par menu acheté",unit:"menus",gift:"ton Smash ou Bao est offert",title:"BASH",headerImg:"img/bash/entete.svg",line:"10e Smash ou Bao offert",lineFont:"Lilita One",lineSize:26,lineAlign:"center",foot:false,bg:"#f7b6d3",tx:"#111111",acc:"#111111",cell:"none",deco:"none",stamps:["p1","p2","p3","p4","p5","p1","p2","p3","p4"].map(k=>({type:"img",img:"img/bash/"+k+".svg",rotate:false,size:1})).concat([{type:"img",img:"img/bash/cadeau.svg",rotate:false,size:1}]),stampEmpties:["v1","v2","v3","v4","v5","v1","v2","v3","v4"].map(k=>"img/bash/"+k+".svg"),stampEmpty:"img/bash/v1.svg",giftImg:"img/bash/cadeau.svg",
   recto:{title:"BASH",titleFont:"Bungee",titleSize:58,tagline:"Smash × Bao · USA x Asie dans ta box",lines:["1 place de l'Amitié entre les peuples, Albi","Devant le CGR"],bg:"#141826",tx:"#f7b6d3"}},
  dishes:[
   {n:"Smash Double",d:"Double steak, double cheddar, salade, tomates, oignons, cornichons, sauce smash.",p:13.9,img:"img/bash/smash-double.jpg",m3d:"../golden/ar/models/burger.glb"},
   {n:"Double Bao",d:"Double steak, double cheddar, salade, coleslaw, pickles d'oignons, sauce ranch.",p:14.9,img:"img/bash/double-bao.jpg"},
   {n:"Bacon Smokey",d:"Double steak, double cheddar, bacon de bœuf fumé, sauce baconnaise.",p:16.9,img:"img/bash/bacon-smokey.jpg"},
   {n:"Bao Katsu",d:"Poulet katsu, cheddar, chou rouge, concombre, sauce verte.",p:14.9,img:"img/bash/bao-katsu.jpg"},
   {n:"Dynamite Karaage",d:"Poulet karaage caramélisé, cheddar, coleslaw, sauce Sweety BBQ.",p:13.9,img:"img/bash/dynamite-karaage.jpg"},
   {n:"Chicken Fried",d:"Poulet frit, cheddar, salade, tomates, oignons, sauce Sweety BBQ.",p:14.9,img:"img/bash/chicken-fried.jpg"},
   {n:"Chicken pop caramélisé ×6",d:"6 bouchées de poulet croustillant laquées au caramel.",p:8.5,img:"img/bash/chicken-pop.jpg"},
   {n:"Twister cheddar bacon",d:"Frites torsadées, cheddar fondu, bacon.",p:6.9,img:"img/bash/twister-cb.jpg"}]
 },
 coolchicken:{
  name:"Cool Chicken",city:"Albi",tag:"Le poulet croustillant fait avec passion",
  logo:"img/coolchicken-logo.svg",icon:"../coolchicken/img/icon-192.png",
  fonts:"family=Anton&family=Rubik:wght@400;500;600;700;800",
  display:"Anton",body:"Rubik",upper:true,
  c:{bg:"#0e0c0b",s1:"#191614",s2:"#2a2420",ac:"#f26a21",ac2:"#ff8a45",on:"#0e0c0b",tx:"#fff6ee",mu:"#a79c93"},
  hero:"../coolchicken/img/cut/burgerbacon.webp",
  maps:"https://www.google.com/maps/search/?api=1&query=Cool+Chicken+130+Bd+Valmy+81000+Albi",
  loyalty:{n:10,fonts:"family=Cherry+Bomb+One",title:"Cool Chicken",titleFont:"Cherry Bomb One",titleSize:34,upper:false,logo:"img/coolchicken/tete.webp",reward:"Menu offert",sub:"1 tampon par menu récupéré",unit:"menus",gift:"ton menu est offert",bg:"#fff6ea",tx:"#0b0908",acc:"#ff6b1a",ink:"#ff6b1a",texture:"paper",bgImage:"img/coolchicken/fond-verso.svg",empty:{type:"ring"},stamp:{type:"img",img:"img/coolchicken/tampon-tete.webp",size:.98},giftImg:"img/coolchicken/cadeau.svg",deco:"none",foot:false,recto:{title:"",logo:false,bg:"#fff6ea",bgImage:"img/coolchicken/recto.svg"}},
  dishes:[
   {n:"Burger Cool",d:"Sauce Cool, pickles, salade, chicken et cheddar.",p:11.9,img:"../coolchicken/img/cut/burgercool.webp",m3d:"../golden/ar/models/burger.glb"},
   {n:"Burger bacon",d:"Sauce Cool, pickles, salade, chicken, bacon et cheddar.",p:12.9,img:"../coolchicken/img/cut/burgerbacon.webp"},
   {n:"Bucket tenders solo",d:"5 tenders, 1 frite maison, 1 boisson, 2 sauces.",p:14.9,img:"../coolchicken/img/cut/bucket.webp",m3d:"../golden/ar/models/krousty.glb"},
   {n:"Toast Steak",d:"Steak, bacon de bœuf, oignons crispy, cheddar, sauce fumée.",p:10.9,img:"../coolchicken/img/cut/toaststeak.webp"},
   {n:"Wrap chicken Cool",d:"Sauce Cool, salade, oignons frits, chicken, cheddar.",p:11.9,img:"../coolchicken/img/cut/wrap.webp"},
   {n:"3 brochettes Satay",d:"Sauce piquante ou sucrée.",p:8.9,img:"../coolchicken/img/cut/satay3.webp"},
   {n:"Burger spicy",d:"Sauce spicy, pickles, salade, chicken, oignons frits, cheddar.",p:11.9,img:"../coolchicken/img/cut/burgerspicy.webp"},
   {n:"Frite maison",d:"Coupées et frites chez nous.",p:3.2,img:"../coolchicken/img/cut/frites.webp"}]
 },
 paia:{
  name:"PAIA Bowl",city:"Albi",tag:"Hawaiian food · Mangez mieux",
  logo:"../paia/img/logo.png",icon:"../paia/img/icon-192.png",
  fonts:"family=Jost:wght@400;500;600;700;800&family=Dancing+Script:wght@700",
  display:"Jost",dw:800,ls:"-.02em",body:"Jost",upper:false,photo:true,light:true,
  c:{bg:"#FFF9EF",s1:"#ffffff",s2:"#ece3d2",ac:"#10846F",ac2:"#156153",on:"#ffffff",tx:"#173d35",mu:"#5d7a72"},
  hero:"../paia/img/maui.jpg",
  maps:"https://www.google.com/maps/search/?api=1&query=PAIA+BOWL+17+rue+Sainte-C%C3%A9cile+Albi",
  loyalty:{"n": 10, "title": "Passeport des Îles", "titleFont": "Dancing Script", "titleSize": 27, "tagline": "1 bowl = 1 tampon d'île", "bg": "#F4E6C8", "tx": "#156153", "acc": "#10846F", "texture": "paper", "border": "#b9925c", "stamps": [{"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#10846F\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#10846F\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Hawaï</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#F28C28\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#F28C28\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Maui</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#c0392b\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#c0392b\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Oahu</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#10846F\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#10846F\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Lanai</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#F28C28\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#F28C28\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"13\">Kahoolawe</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#c0392b\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#c0392b\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"17.5\">Waikiki</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#10846F\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#10846F\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Pahoa</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#F28C28\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#F28C28\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Kaui</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><g fill=\"none\" stroke=\"#c0392b\"><circle cx=\"50\" cy=\"50\" r=\"44\" stroke-width=\"4\"/><circle cx=\"50\" cy=\"50\" r=\"37\" stroke-width=\"1.6\"/></g><g fill=\"#c0392b\"><path d=\"M50 24c-1.5-4-1.5-7 0-10 1.5 3 1.5 6 0 10zM48.5 25c-3.5-2-5-5-5-8 3 1 4.5 4 5 8zM51.5 25c3.5-2 5-5 5-8-3 1-4.5 4-5 8z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"21\">Nihau</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"6\" letter-spacing=\"1\">PAIA BOWL</text></g></svg>", "size": 0.98}, {"type": "svg", "svg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"44\" fill=\"#F5C13B\"/><circle cx=\"50\" cy=\"50\" r=\"37\" fill=\"none\" stroke=\"#156153\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\"/><g fill=\"#156153\"><path d=\"M50 30c-2-5-2-9 0-13 2 4 2 8 0 13zM48 31c-4-2-6-6-6-10 3 1 5 5 6 10zM52 31c4-2 6-6 6-10-3 1-5 5-6 10z\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Jost, sans-serif\" font-weight=\"800\" font-size=\"15\">OFFERT</text><text x=\"50\" y=\"72\" text-anchor=\"middle\" font-family=\"Dancing Script, cursive\" font-weight=\"700\" font-size=\"11\">Aloha !</text></g></svg>", "size": 0.98}], "empty": {"type": "dashed"}, "giftCell": {"svg": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"44\" fill=\"#F5C13B\"/><text x=\"50\" y=\"58\" text-anchor=\"middle\" font-family=\"Jost\" font-weight=\"800\" font-size=\"17\" fill=\"#156153\">OFFERT</text></svg>"}, "unit": "îles", "gift": "ton bowl est offert", "reward": "Ton 10e bowl offert", "recto": {"title": "PASSEPORT", "titleFont": "Jost", "titleSize": 40, "tagline": "des petites Îles · PAIA Bowl", "lines": ["17 rue Sainte-Cécile, Albi", "09 85 10 14 73"], "bg": "#10846F", "tx": "#fff", "logo": "../paia/img/logo-w.png"}, "logo": "../paia/img/logo.png"},
  dishes:[
   {n:"Maui",d:"Poké bowl au saumon, riz, légumes frais.",p:10.9,img:"../paia/img/maui.jpg",m3d:"models/paia-maui.glb"},
   {n:"Hawaï",d:"Le classique hawaïen.",p:10.9,img:"../paia/img/hawai.jpg",m3d:"models/paia-hawai.glb"},
   {n:"Oahu",d:"Poké bowl, protéine au choix.",p:10.9,img:"../paia/img/oahu.jpg",m3d:"models/paia-oahu.glb"},
   {n:"Waikiki",d:"Poké bowl généreux et coloré.",p:10.9,img:"../paia/img/waikiki.jpg",m3d:"models/paia-waikiki.glb"},
   {n:"Lanai",d:"Poké bowl.",p:10.9,img:"../paia/img/lanai.jpg"},
   {n:"Chirashi",d:"Encore plus de protéines.",p:12.9,img:"../paia/img/chirashi.jpg"},
   {n:"Smoothie bowl",d:"Base smoothie de fruits frais, toppings.",p:6.9,img:"../paia/img/uliuli.jpg"},
   {n:"Bubble tea",d:"Thé vert et vrais morceaux de fruits, 40 cl.",p:5.9,img:"../paia/img/bubble.jpg"}]
 },
 wokpoke:{
  name:"Wok & Poké",city:"Albi",tag:"Woks minute & poké bowls",
  logo:"../wokpoke/img/logo.webp",icon:"../wokpoke/img/icon-192.png",
  fonts:"family=Archivo:wdth,wght@62..125,500..900&family=Manrope:wght@500;600;700;800",
  display:"Archivo",dw:900,ls:"-.01em",body:"Manrope",upper:true,
  c:{bg:"#170907",s1:"#22110d",s2:"#3a1d16",ac:"#ffc23d",ac2:"#c9f04d",on:"#170907",tx:"#fff4e2",mu:"#b39a8a"},
  hero:"../wokpoke/img/cut/poulet.webp",
  maps:"https://www.google.com/maps/search/?api=1&query=Wok+%26+Pok%C3%A9+1+rue+de+Verdusse+Albi",
  loyalty:{n:10,reward:"Ton 10e bol offert",sub:"1 tampon par wok ou poké acheté",unit:"bols",gift:"le 10e est pour nous",title:"Compose ton bol",titleSize:24,upper:true,logo:false,tagline:"Wok & Poké · Albi",bg:"#FFF5DF",tx:"#EF402F",acc:"#191914",texture:"paper",border:"#EF402F",layout:"boxes",stamp:{type:"svg",svg:"<svg viewBox=\"0 0 100 100\" fill=\"none\" stroke=\"#191914\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 46c0 22 17 34 38 34s38-12 38-34z\" fill=\"#EF402F\"/><path d=\"M40 86h20\"/><path d=\"M20 46c4-8 8-8 12 0s8 8 12 0 8-8 12 0 8 8 12 0 8-8 12 0\"/><path d=\"M58 40L84 8M66 42L92 14\"/><path d=\"M34 30q-5-7 0-14M46 28q-5-7 0-14\"/></svg>",size:.9,rotate:false},empty:{type:"none",svg:"<svg viewBox=\"0 0 100 100\" fill=\"none\" stroke=\"#191914\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"50\" cy=\"46\" rx=\"38\" ry=\"8\"/><path d=\"M12 46c0 22 17 34 38 34s38-12 38-34\"/><path d=\"M40 86h20\"/></svg>"},giftCell:{svg:"<svg viewBox=\"0 0 100 100\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M30 22l8 10 12-14 12 14 8-10v14H30z\" fill=\"#FFC23D\" stroke=\"#191914\" stroke-width=\"4\"/><path d=\"M12 50c0 22 17 34 38 34s38-12 38-34z\" fill=\"#EF402F\" stroke=\"#191914\" stroke-width=\"5\"/><path d=\"M40 90h20\" stroke=\"#191914\" stroke-width=\"5\"/></svg>"},line:"Encore {left} bols et le 10e est pour nous",deco:"none",recto:{title:"Wok & Poké",titleSize:44,tagline:"Le goût qui fait la différence",lines:["1 rue de Verdusse · Albi","05 63 36 38 81"],bg:"#EF402F",tx:"#FFF5DF"}},
  dishes:[
   {n:"Poké Saumon",d:"Riz vinaigré, saumon frais, avocat, ananas, tomates cerises, mesclun.",p:16.9,img:"../wokpoke/img/cut/poke-saumon.webp",m3d:"models/paia-maui.glb"},
   {n:"Wok Poulet",d:"Nouilles aux œufs, poulet tendre, champignons, légumes et œufs.",p:13.9,img:"../wokpoke/img/cut/poulet.webp"},
   {n:"Wok Bœuf",d:"Nouilles aux œufs, bœuf fondant, poivrons, légumes, sésame.",p:15.9,img:"../wokpoke/img/cut/boeuf.webp"},
   {n:"Wok Thaï",d:"Noodles de riz, crevettes, brocolis, sauce chili thaï.",p:15.9,img:"../wokpoke/img/cut/thai.webp"},
   {n:"Wok Spicy",d:"Udon, poulet, poivrons, sauce Hot épicée.",p:13.9,img:"../wokpoke/img/cut/spicy.webp"},
   {n:"Poké César",d:"Mesclun, poulet, tomates cerises, mozzarella, mangue.",p:15.9,img:"../wokpoke/img/cut/poke-cesar.webp"},
   {n:"Wok Riz",d:"Riz, poulet, poivrons, oignons frits, sauce teriyaki.",p:15.9,img:"../wokpoke/img/cut/riz.webp"},
   {n:"Wok Végé",d:"Riz jasmin, tofu, bambou, légumes, sauce curry douce.",p:12.9,img:"../wokpoke/img/cut/vege.webp"}]
 },
 foodpoint:{
  name:"Food Point",city:"Albi",tag:"Kebab maison, smash & tacos",
  logo:"img/foodpoint/logo.png",icon:"../foodpoint/img/icon-192.png",
  fonts:"family=Archivo:wdth,wght@62..125,500..900&family=Manrope:wght@500;600;700;800",
  display:"Archivo",dw:900,ls:"-.01em",body:"Manrope",upper:true,photo:true,
  c:{bg:"#141110",s1:"#1f1a18",s2:"#2c2522",ac:"#f8a000",ac2:"#ffb733",on:"#141110",tx:"#fff4e2",mu:"#998c80"},
  hero:"img/foodpoint/smash.jpg",
  rating:{n:"4,7",c:"370"},
  maps:"https://www.google.com/maps/search/?api=1&query=Food+Point+22+rue+de+Verdusse+Albi",
  loyalty:{n:10,cols:5,reward:"Ton 10e menu offert",sub:"1 tampon par menu acheté",unit:"menus",gift:"le suivant est pour nous",
   fonts:"family=Alfa+Slab+One&family=Shrikhand",bg:"#f3ead8",tx:"#c41e2e",acc:"#c41e2e",texture:"paper",bgImage:"img/foodpoint/damier.svg",
   logo:false,title:"10e MENU OFFERT",titleFont:"Alfa Slab One",fw:400,titleSize:27,upper:false,
   empty:{type:"ring"},stamp:{type:"img",img:"img/foodpoint/tampon.svg",size:1},giftImg:"img/foodpoint/cadeau.svg",
   recto:{bgImage:"img/foodpoint/recto.jpg",bg:"#f3ead8",logo:false}},
  dishes:[
   {n:"Tacos simple",d:"1 viande au choix, frites maison, sauce fromagère. Double 7,50 €, triple 10,50 €. Menu +2 €.",p:6,img:"img/foodpoint/tacos.jpg",m3d:"../ag3d/ar/models/tacos.glb",ios:"../ag3d/ar/models/tacos.usdz"},
   {n:"Kebab maison",d:"Broche préparée maison, crudités, sauce au choix. Galette, pain rond, baguette ou naan maison. Menu (frites maison + boisson) 8 €.",p:6,img:"img/foodpoint/broche.jpg",m3d:"../ag3d/ar/models/scan-exemple.glb",ios:"../ag3d/ar/models/scan-exemple.usdz"},
   {n:"Smashy Cheese",d:"Steak smashé, double cheddar, salade, oignon grillé, sauce blanche. Menu +2 €.",p:6,img:"img/foodpoint/smash.jpg",m3d:"../golden/ar/models/burger.glb"},
   {n:"Mac Poutine",d:"Frites maison, viande hachée, emmental, sauce BBQ, cheddar, oignons frits.",p:7.9,img:"img/foodpoint/poutine.jpg"},
   {n:"Naan maison",d:"Pain naan fromagé ou nature fait maison, viande, crudités, sauce. Menu 8 €.",p:6,img:"img/foodpoint/naan.jpg"}]
 }
};
