-- Тестовое меню. Цены — целые приднестровские рубли (руб. ПМР).
-- Фото — ссылками на Wikimedia Commons (свободные лицензии).
insert into categories (id, name, sort) values
  (1, 'Шаверма', 1),
  (2, 'Закуски', 2),
  (3, 'Напитки', 3);
select setval('categories_id_seq', 3);

insert into menu_items (category_id, name, description, photo_url, price, is_available, sort) values
  (1, 'Классическая', 'Курица, свежие овощи, соус чесночный, лаваш',
     'https://images.unsplash.com/photo-1676300187013-7540d4e9440d?w=800&h=600&fit=crop&q=80', 45, true, 1),
  (1, 'Большая', 'Двойная порция курицы, овощи, два соуса',
     'https://images.unsplash.com/photo-1662116765994-1e4200c43589?w=800&h=600&fit=crop&q=80', 60, true, 2),
  (1, 'С говядиной', 'Говядина, маринованный лук, томаты, острый соус',
     'https://images.unsplash.com/photo-1719282431565-3b30bb7d2658?w=800&h=600&fit=crop&q=80', 55, false, 3),
  (2, 'Картофель фри', 'Порция 150 г',
     'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=800&h=600&fit=crop&q=80', 25, true, 1),
  (3, 'Айран', '0,5 л',
     'https://images.unsplash.com/photo-1630409346699-79481a79db52?w=800&h=600&fit=crop&q=80', 15, true, 1),
  (3, 'Морс', 'Клюквенный, 0,4 л',
     'https://images.unsplash.com/photo-1670398563365-156dcbad9b9b?w=800&h=600&fit=crop&q=80', 15, true, 2);
