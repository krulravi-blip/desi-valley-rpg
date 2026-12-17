const ZONES = {
  farm: {
    name: "🌾 Grandpa's Farm (East -> Town | South -> Beach)",
    base: 'grass', cols: 28, rows: 18,
    paths: [[13,5,15,17],[14,9,27,10]],
    houses: [{x:8,y:5,label:"🏠 Your Farmhouse"}],
    trees: [[2,2],[5,2],[20,3],[24,3],[3,13],[6,14],[22,14],[25,13],[2,8],[24,6]],
    npcs: [{x:17,y:8,name:"Mayor Lewis",lines:["Welcome to the valley, farmer!","Head EAST along the path to visit Pelican Town, or go SOUTH to the Beach!","Willy's sailboat at the pier can take you to Dragon Island."]}],
    exits: [
      {x:27,y:9,w:1,h:2,to:'town',tx:2,ty:9,label:"➡ Town"},
      {x:13,y:17,w:3,h:1,to:'beach',tx:14,ty:2,label:"⬇ Beach"}
    ]
  },
  town: {
    name: "🏘️ Valley Town Square (West -> Farm | South -> Beach)",
    base: 'grass', cols: 28, rows: 18,
    paths: [[0,9,25,10],[13,5,15,17]],
    houses: [{x:7,y:5,label:"🏪 Pierre's Store"},{x:19,y:5,label:"⚒️ Clint's Forge"},{x:21,y:13,label:"🏡 Robin's House"}],
    trees: [[2,3],[13,2],[25,3],[3,14],[9,14]],
    npcs: [
      {x:9,y:8,name:"Pierre",lines:["Fresh seeds and supplies arrive every morning!","Talk to everyone in town to learn valley secrets."]},
      {x:18,y:8,name:"Robin",lines:["I'm the local carpenter. Your grandfather's farm has great potential!","Be careful if you sail to Dragon Island—bring courage!"]}
    ],
    exits: [
      {x:0,y:9,w:1,h:2,to:'farm',tx:25,ty:9,label:"⬅ Farm"},
      {x:13,y:17,w:3,h:1,to:'beach',tx:14,ty:2,label:"⬇ Beach"}
    ]
  },
  beach: {
    name: "🏖️ Starlight Beach & Pier (North -> Farm | Boat -> Dragon Island)",
    base: 'sand', cols: 28, rows: 18, waterFromRow: 12,
    paths: [[13,0,15,4]],
    pier: {col:14, from:11, to:15},
    boat: {x:14,y:15,to:'island',tx:14,ty:13,label:"⛵ Sail to Dragon Island"},
    houses: [{x:7,y:4,label:"🎣 Willy's Fish Shop"}],
    trees: [[2,2],[5,2],[21,2],[25,2]],
    npcs: [{x:12,y:9,name:"Captain Willy",lines:["Ahoy! The ocean water is deep—no swimming allowed!","Walk down the wooden pier and tap the Sailboat (or ACTION) to sail to Dragon Island!"]}],
    exits: [{x:13,y:0,w:3,h:1,to:'farm',tx:14,ty:15,label:"⬆ Farm"}]
  },
  island: {
    name: "🐉 Dragon Island (Volcanic Peak | Boat -> Return to Beach)",
    base: 'volcano', cols: 28, rows: 18, islandBorder: true,
    paths: [[13,6,15,13]],
    boat: {x:14,y:14,to:'beach',tx:14,ty:13,label:"⛵ Sail Back to Beach"},
    houses: [],
    trees: [[5,5],[22,5],[6,11],[21,11]],
    npcs: [],
    dragon: {x:14,y:5,hp:200},
    exits: []
  }
};
