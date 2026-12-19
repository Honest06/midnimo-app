// Stable leaf IDs go straight into the existing products.category column.
// Each audience uses the same tree, including deep links and campaign validation.
const group = (id, name, children, short=name) => ({id,name,children,short});
const item = (id, name) => group(id,name,[]);
export const departments = [
  group('apple','Apple products',[
    item('iphones','iPhones'),item('ipads','iPads'),item('apple-accessories','Accessories')
  ],'Apple'),
  group('android','Android phones',[
    item('samsung','Samsung'),item('honor','HONOR'),item('oppo','OPPO'),
    item('xiaomi','Xiaomi'),item('tecno','TECNO'),item('infinix','Infinix'),
    item('google','Google Pixel'),item('vivo','vivo'),item('oneplus','OnePlus'),
    item('motorola','Motorola'),item('realme','realme'),item('nokia','Nokia')
  ],'Android'),
  group('home-appliances','Home appliances',[
    item('washers','Washing machines'),item('fridges','Refrigerators'),item('tvs','TVs'),
    item('kitchen','Kitchen appliances'),item('cooling','Air conditioners'),item('appliances','Other appliances')
  ],'Appliances'),
  group('furniture','Furniture',[
    group('bedroom','Bedroom',[
      item('beds','Beds'),item('mattresses','Mattresses'),item('wardrobes','Wardrobes'),item('nightstands','Bedside tables')
    ]),
    group('living-room','Living room',[
      item('sofas','Sofas'),item('armchairs','Armchairs'),item('coffee-tables','Coffee tables'),item('tv-units','TV stands')
    ])
  ]),
  group('electronics','More electronics',[
    item('laptops','Laptops'),item('phones','Other phones'),item('phone-accessories','Phone accessories')
  ],'Electronics')
];

export const sections = new Map();
export const leaves = new Map();
export const routes = new Map();
function indexTree(nodes,parent){
  for(const node of nodes){
    node.parentId=parent?.id;
    node.href=(parent?.href||'#catalog')+'/'+node.id;
    sections.set(node.id,node);
    routes.set(node.href,node);
    indexTree(node.children,node);
    node.categories=node.children.length?node.children.flatMap(child=>child.categories):[node.id];
    if(!node.children.length)leaves.set(node.id,node);
  }
}
indexTree(departments);

export const shopSlides=[
  ['demo-shop-furniture','Home furniture','Sofas, beds and more','Shop furniture','#catalog/furniture','/assets/shop-sofa.jpg','Green velvet sofa'],
  ['demo-shop-apple','Explore Apple','iPhones, iPads and accessories','Shop Apple','#catalog/apple','/assets/shop-airpods.jpg','Apple AirPods Pro'],
  ['demo-shop-android','Android phones','Find your favourite brand','Shop Android','#catalog/android','/assets/shop-samsung.jpg','Samsung Galaxy phones']
];
export const demoListings=[
  ['iphone','iphones','iPhone 13 Pro','128 GB · Alpine green',54900,5],
  ['samsung','samsung','Samsung Galaxy S23','128 GB · 5G',24900,4],
  ['ipad','ipads','iPad Pro','12.9-inch · Wi-Fi',32500,3],
  ['honor','honor','HONOR 90','256 GB · 5G',19500,6],
  ['airpods','apple-accessories','AirPods Pro','2nd generation',12500,5],
  ['oppo','oppo','OPPO Reno6 Pro+','128 GB · 5G',17500,3],
  ['sofa','sofas','Velvet sofa','Two seats · Green',37000,2],
  ['bed','beds','Upholstered bed','Double · Beige',28500,4]
];
