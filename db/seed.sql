insert into categories (id, name, sort) values
  (1, 'Шаверма', 1),
  (2, 'Закуски', 2),
  (3, 'Напитки', 3);
select setval('categories_id_seq', 3);

insert into menu_items (category_id, name, description, photo_url, price, is_available, sort) values
  (1, 'Классическая', 'Курица, свежие овощи, соус чесночный, лаваш',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/D%C3%B6ner_Kebab_plate_with_onions.jpg/960px-D%C3%B6ner_Kebab_plate_with_onions.jpg', 290, true, 1),
  (1, 'Большая', 'Двойная порция курицы, овощи, два соуса',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/D%C3%B6ner_kebab_at_Elias_D%C3%B6ner_Kebab.jpg/960px-D%C3%B6ner_kebab_at_Elias_D%C3%B6ner_Kebab.jpg', 390, true, 2),
  (1, 'С говядиной', 'Говядина, маринованный лук, томаты, острый соус', null, 360, false, 3),
  (2, 'Картофель фри', 'Порция 150 г',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg/960px-Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg', 150, true, 1),
  (3, 'Айран', '0,5 л', null, 120, true, 1),
  (3, 'Морс', 'Клюквенный, 0,4 л', null, 110, true, 2);
