-- Тестовое меню. Цены — целые приднестровские рубли (руб. ПМР).
-- Фото — ссылками на Wikimedia Commons (свободные лицензии).
insert into categories (id, name, sort) values
  (1, 'Шаверма', 1),
  (2, 'Закуски', 2),
  (3, 'Напитки', 3);
select setval('categories_id_seq', 3);

insert into menu_items (category_id, name, description, photo_url, price, is_available, sort) values
  (1, 'Классическая', 'Курица, свежие овощи, соус чесночный, лаваш',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/3/39/Flickr_-_cyclonebill_-_Shawarma_%281%29.jpg/960px-Flickr_-_cyclonebill_-_Shawarma_%281%29.jpg', 45, true, 1),
  (1, 'Большая', 'Двойная порция курицы, овощи, два соуса',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Flickr_-_cyclonebill_-_Shawarma.jpg/960px-Flickr_-_cyclonebill_-_Shawarma.jpg', 60, true, 2),
  (1, 'С говядиной', 'Говядина, маринованный лук, томаты, острый соус',
     'https://upload.wikimedia.org/wikipedia/commons/5/53/Beef_Shawarma.jpg', 55, false, 3),
  (2, 'Картофель фри', 'Порция 150 г',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg/960px-Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg', 25, true, 1),
  (3, 'Айран', '0,5 л',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Selbst_gemachter_Ayran_im_original-t%C3%BCrkischen_Glas.jpg/960px-Selbst_gemachter_Ayran_im_original-t%C3%BCrkischen_Glas.jpg', 15, true, 1),
  (3, 'Морс', 'Клюквенный, 0,4 л',
     'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Mors_%28ru._%D0%9C%D0%BE%D1%80%D1%81_-_%D0%BF%D1%80%D0%BE%D1%85%D0%BB%D0%B0%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%BD%D0%B5%D0%B3%D0%B0%D0%B7%D0%B8%D1%80%D0%BE%D0%B2%D0%B0%D0%BD%D0%BD%D1%8B%D0%B9_%D0%BD%D0%B0%D0%BF%D0%B8%D1%82%D0%BE%D0%BA%29.JPG/960px-Mors_%28ru._%D0%9C%D0%BE%D1%80%D1%81_-_%D0%BF%D1%80%D0%BE%D1%85%D0%BB%D0%B0%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%BD%D0%B5%D0%B3%D0%B0%D0%B7%D0%B8%D1%80%D0%BE%D0%B2%D0%B0%D0%BD%D0%BD%D1%8B%D0%B9_%D0%BD%D0%B0%D0%BF%D0%B8%D1%82%D0%BE%D0%BA%29.JPG', 15, true, 2);
