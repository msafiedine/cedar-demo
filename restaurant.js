// Everything about the restaurant lives here. Change this file to make the demo for someone else.
window.RESTAURANT = {
  name: 'Cedar',
  table: 12,

  // Two brand colors: the main one, and a light one for the logo and main button.
  brand: '#143D30',
  accent: '#F2EFE6',

  // Path to a square logo, such as 'logo.png'. Leave empty to use the cedar drawing.
  logo: '',

  // Rates shown on the bill.
  service: 0.10,
  vat: 0.075,

  menu: [
    { title: 'Cold mezze', items: [
      { id: 'hummus', name: 'Hummus', about: 'Chickpeas, tahini, lemon and olive oil', price: 6500 },
      { id: 'moutabal', name: 'Moutabal', about: 'Smoked aubergine with tahini', price: 6500 },
      { id: 'fattoush', name: 'Fattoush', about: 'Garden salad, toasted bread and sumac', price: 7000 },
      { id: 'tabbouleh', name: 'Tabbouleh', about: 'Parsley, bulgur, tomato and lemon', price: 7000 }
    ] },
    { title: 'Hot mezze', items: [
      { id: 'kibbeh', name: 'Kibbeh', about: 'Fried bulgur shells filled with minced lamb', price: 8000 },
      { id: 'rolls', name: 'Cheese rolls', about: 'Crisp pastry with white cheese', price: 7500 },
      { id: 'falafel', name: 'Falafel', about: 'Served with tahini and pickles', price: 6500 },
      { id: 'batata', name: 'Batata harra', about: 'Potatoes with garlic, chilli and coriander', price: 5500 }
    ] },
    { title: 'Grill', items: [
      { id: 'tawook', name: 'Shish tawook', about: 'Chicken skewers with garlic sauce', price: 14500 },
      { id: 'kafta', name: 'Kafta', about: 'Minced lamb skewers with parsley and onion', price: 13500 },
      { id: 'grill', name: 'Mixed grill', about: 'Tawook, kafta and lamb cubes', price: 24000 }
    ] },
    { title: 'Drinks', items: [
      { id: 'chapman', name: 'Chapman', about: 'The Nigerian classic, over ice', price: 4000 },
      { id: 'lemonade', name: 'Mint lemonade', about: 'Fresh lemon blended with mint', price: 4000 }
    ] },
    { title: 'Desserts', items: [
      { id: 'baklava', name: 'Baklava', about: 'Layered pastry with nuts and syrup', price: 5500 },
      { id: 'knefeh', name: 'Knefeh', about: 'Warm cheese pastry with orange blossom syrup', price: 7000 }
    ] }
  ],

  // What this table has ordered: menu id and quantity.
  order: [['hummus', 1], ['fattoush', 1], ['tawook', 2], ['grill', 1], ['chapman', 2], ['baklava', 1]]
};
