/* Un commerce = une entrée. Le QR de table pointe vers qr/?s=<id>.
   Chemins relatifs à qr/. m3d = modèle 3D (.glb) ; sans m3d le plat est montré en photo, « scan sur place ». */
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
  loyalty:{n:10,stamp:"★",reward:"Ton 10e menu offert",sub:"1 tampon par menu acheté"},
  dishes:[
   {n:"Tacos Double",d:"2 viandes, frites, sauce fromagère maison, sauce au choix.",p:12.8,img:"../starchicken/img/c-tacos.webp",m3d:"../ag3d/ar/models/tacos.glb",ios:"../ag3d/ar/models/tacos.usdz"},
   {n:"L'Intru",d:"Steak haché 120 g façon bouchère, cheddar, crudités. Pain artisanal.",p:11.2,img:"../starchicken/img/c-intru.webp",m3d:"../golden/ar/models/burger.glb"},
   {n:"Le Crousty",d:"Filet de dinde pané croustillant, crudités, sauce.",p:10.4,img:"../starchicken/img/c-crousty.webp",m3d:"../golden/ar/models/krousty.glb"},
   {n:"Menu Tenders ×5",d:"5 tenders panés aux cornflakes, frites, boisson.",p:14.4,img:"../starchicken/img/c-tenders.webp"},
   {n:"Hot Wingos ×7",d:"7 ailes épicées, frites, boisson.",p:14.4,img:"../starchicken/img/c-wings.webp"},
   {n:"Bucket Duo",d:"12 tenders ou 16 wings, 2 frites, 2 boissons.",p:30.5,img:"../starchicken/img/c-bucket.webp"},
   {n:"L'Américain",d:"Demi-baguette gratinée à l'emmental, viande au choix.",p:10.4,img:"../starchicken/img/c-americain.webp"},
   {n:"Tiramisu spéculos",d:"Tiramisu maison spéculos caramel.",p:5.9,img:"../starchicken/img/c-tiramisu.webp"}]
 }
};
