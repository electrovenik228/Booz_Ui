-- Сгенерировано scripts/generate-seed.ts — не редактировать вручную.
-- Тестовые данные до получения реального меню заведения.

insert into public.categories (id, name, slug, sort_order, is_active) values
  ('4c7bd70b-7922-3182-4ee1-f238716a0996', 'Горячее', 'hot', 1, true),
  ('b5c9d1c4-892b-8191-1354-5db3be57ea2a', 'Супы', 'soups', 2, true),
  ('bfd3e15e-9f0c-3218-752f-6706765b4754', 'Манты и выпечка', 'dough', 3, true),
  ('524eea40-c5a6-cbe8-699c-ecfde7b9b5b5', 'Салаты', 'salads', 4, true),
  ('885c5c7e-1bc5-defb-0962-ffb6cd978b9e', 'Напитки', 'drinks', 5, true);

insert into public.dishes (id, category_id, name, slug, description, composition, weight, calories, price, image_url, tags, is_available, sort_order) values
  ('65c834e4-2457-6f5e-7130-2e97a4e17252', '4c7bd70b-7922-3182-4ee1-f238716a0996', 'Бешбармак', 'beshbarmak', 'Тонкая домашняя лапша с отварной говядиной и луком в бульоне — главное блюдо праздничного дастархана.', 'Говядина, домашняя лапша, лук, бульон, специи', '400 г', 720, 520, '/images/dishes/beshbarmak.jpg', array['hit']::text[], true, 1),
  ('b6c8d950-2b99-3050-d61d-49aa44e2a399', '4c7bd70b-7922-3182-4ee1-f238716a0996', 'Плов', 'plov', 'Рассыпчатый рис девзира с бараниной, морковью, нутом и чесноком, приготовленный в казане.', 'Рис, баранина, морковь, нут, лук, чеснок, зира', '350 г', 650, 380, '/images/dishes/plov.jpg', array['hit']::text[], true, 2),
  ('9da74b60-4936-0b14-1476-1f3e703a8b51', '4c7bd70b-7922-3182-4ee1-f238716a0996', 'Гуйру лагман', 'lagman', 'Тянутая лапша с обжаренной говядиной, болгарским перцем и овощами в густом соусе.', 'Лапша, говядина, перец, помидоры, редька, чеснок, соус', '380 г', 610, 360, '/images/dishes/lagman.jpg', array['spicy']::text[], true, 3),
  ('6449c639-fb6b-ac23-7a31-c9d0657affd1', '4c7bd70b-7922-3182-4ee1-f238716a0996', 'Куурдак', 'kuurdak', 'Жаркое из баранины с картофелем и луком, томлёное в казане до золотистой корочки.', 'Баранина, картофель, лук, специи', '320 г', 680, 450, '/images/dishes/kuurdak.jpg', array['new']::text[], true, 4),
  ('69cd1817-c9db-e5f1-3c75-7d4af6c3511a', '4c7bd70b-7922-3182-4ee1-f238716a0996', 'Шашлык из баранины', 'shashlik', 'Сочная маринованная баранина на углях. Цена за один шампур.', 'Баранина, лук, специи', '180 г', 420, 290, '/images/dishes/shashlik.jpg', array[]::text[], true, 5),
  ('4e962622-639b-9b69-d14c-2603dea22230', 'b5c9d1c4-892b-8191-1354-5db3be57ea2a', 'Шорпо', 'shorpo', 'Прозрачный наваристый бульон из баранины с картофелем, морковью и зеленью.', 'Баранина, картофель, морковь, лук, зелень', '400 мл', null, 320, '/images/dishes/shorpo.jpg', array[]::text[], true, 6),
  ('a0a40f45-3996-3c67-7b6f-9d6e91ca142d', 'b5c9d1c4-892b-8191-1354-5db3be57ea2a', 'Ашлям-фу', 'ashlyam-fu', 'Холодный каракольский суп: лапша, крахмальное желе и омлет в остром уксусном бульоне.', 'Лапша, крахмальное желе, яйцо, бульон, уксус, перец', '350 мл', null, 180, '/images/dishes/ashlyam-fu.jpg', array['spicy', 'new']::text[], true, 7),
  ('d1d857e1-7e43-91d0-a528-01301772d6bd', 'bfd3e15e-9f0c-3218-752f-6706765b4754', 'Манты', 'manty', 'Сочные манты на пару с рубленой говядиной и курдючным салом.', 'Тесто, говядина, лук, курдючное сало', '5 шт', 560, 350, '/images/dishes/manty.jpg', array['hit']::text[], true, 8),
  ('7c30c222-7c56-e6cc-3bc3-c7480c1181cc', 'bfd3e15e-9f0c-3218-752f-6706765b4754', 'Самса с мясом', 'samsa', 'Слоёная самса из тандыра с говядиной и луком.', 'Слоёное тесто, говядина, лук, кунжут', '180 г', null, 120, '/images/dishes/samsa.jpg', array['hit']::text[], true, 9),
  ('47bd0629-4534-3928-deb5-dbd5b3d44c48', 'bfd3e15e-9f0c-3218-752f-6706765b4754', 'Чучвара', 'chuchvara', 'Маленькие пельмени ручной лепки, подаются со сметаной.', 'Тесто, говядина, лук, сметана', '300 г', null, 330, '/images/dishes/chuchvara.jpg', array[]::text[], true, 10),
  ('7c3ea5ec-e42d-ac71-f012-7f6834713f3d', 'bfd3e15e-9f0c-3218-752f-6706765b4754', 'Боорсоки', 'boorsok', 'Пышные жареные кусочки теста — к чаю и к супу.', 'Тесто, масло', '200 г', null, 150, '/images/dishes/boorsok.jpg', array[]::text[], false, 11),
  ('3425f74d-1b26-7102-05e9-db7228ed7fbd', '524eea40-c5a6-cbe8-699c-ecfde7b9b5b5', 'Ачичук', 'achichuk', 'Лёгкий салат из помидоров и лука — классика к плову и шашлыку.', 'Помидоры, лук, зелень, перец', '200 г', null, 160, '/images/dishes/achichuk.jpg', array[]::text[], true, 12),
  ('47413adb-947f-22c6-43f6-62b2b9039404', '524eea40-c5a6-cbe8-699c-ecfde7b9b5b5', 'Свежий салат', 'fresh-salad', 'Огурцы, помидоры и зелень с маслом и солью.', 'Огурцы, помидоры, зелень, масло', '220 г', null, 220, '/images/dishes/fresh-salad.jpg', array[]::text[], true, 13),
  ('c74abef0-ffe7-0ea4-207f-ddf7d7eeabe4', '885c5c7e-1bc5-defb-0962-ffb6cd978b9e', 'Чай чёрный', 'tea', 'Свежезаваренный чёрный чай в чайнике.', 'Чёрный чай', '0,5 л', null, 150, '/images/dishes/tea.jpg', array[]::text[], true, 14),
  ('41267940-d700-6433-4ce0-e0c13dde901c', '885c5c7e-1bc5-defb-0962-ffb6cd978b9e', 'Айран', 'ayran', 'Освежающий кисломолочный напиток.', 'Кисломолочный продукт, вода, соль', '0,5 л', null, 90, '/images/dishes/ayran.jpg', array[]::text[], true, 15),
  ('1c60ea4a-2166-8f3a-cf9e-3d3bf1d1ffe5', '885c5c7e-1bc5-defb-0962-ffb6cd978b9e', 'Компот из сухофруктов', 'kompot', 'Домашний компот из кураги, чернослива и изюма.', 'Курага, чернослив, изюм, вода, сахар', '0,5 л', null, 120, '/images/dishes/kompot.jpg', array[]::text[], true, 16);

insert into public.dish_options (id, dish_id, option_group, name, price_delta, sort_order) values
  ('24fd315d-85c2-620b-50d6-57ebc80ac04b', '65c834e4-2457-6f5e-7130-2e97a4e17252', 'size', 'Стандарт · 400 г', 0, 1),
  ('e235640f-7646-8d1f-2c65-8a9783e6be2b', '65c834e4-2457-6f5e-7130-2e97a4e17252', 'size', 'Большой · 600 г', 230, 2),
  ('c01e2d38-9c25-ed45-5867-2fb982c49e69', '65c834e4-2457-6f5e-7130-2e97a4e17252', 'addon', 'Чашка шорпо', 90, 3),
  ('2ac9d2f3-1e3d-a49a-08a6-980457234961', '65c834e4-2457-6f5e-7130-2e97a4e17252', 'addon', 'Доп. мясо', 180, 4),
  ('c465c789-eec9-d064-61ae-338c9c4034dd', 'b6c8d950-2b99-3050-d61d-49aa44e2a399', 'size', 'Стандарт · 350 г', 0, 1),
  ('226a448f-1911-e6d1-a2cd-e65158eaef48', 'b6c8d950-2b99-3050-d61d-49aa44e2a399', 'size', 'Большой · 500 г', 150, 2),
  ('3ddacda7-9928-36ec-c03f-d5c1e2f0a112', 'b6c8d950-2b99-3050-d61d-49aa44e2a399', 'addon', 'Перепелиные яйца', 60, 3),
  ('ad8f387b-7f28-5a30-4132-f0bb49c6e312', 'b6c8d950-2b99-3050-d61d-49aa44e2a399', 'addon', 'Ачичук', 90, 4),
  ('b5cfc63a-693e-6d70-fcf1-4a8481853fb8', '9da74b60-4936-0b14-1476-1f3e703a8b51', 'addon', 'Доп. лапша', 60, 1),
  ('6bc89147-2023-a413-fa9b-c3c05623a248', '9da74b60-4936-0b14-1476-1f3e703a8b51', 'addon', 'Острый соус', 30, 2),
  ('34460850-d976-8867-ba6a-35351a58586b', '69cd1817-c9db-e5f1-3c75-7d4af6c3511a', 'addon', 'Маринованный лук', 30, 1),
  ('5007d046-6694-9fff-fb34-23af5a94303b', '69cd1817-c9db-e5f1-3c75-7d4af6c3511a', 'addon', 'Лепёшка', 40, 2),
  ('f1c0b064-9179-1e8f-0086-94984c1cc071', 'd1d857e1-7e43-91d0-a528-01301772d6bd', 'size', '5 шт', 0, 1),
  ('0b42425f-c5bc-54ef-1588-9c5d6b9af178', 'd1d857e1-7e43-91d0-a528-01301772d6bd', 'size', '10 шт', 320, 2),
  ('c3dc94ea-38b7-fb47-3e65-7bbca0e5d076', 'd1d857e1-7e43-91d0-a528-01301772d6bd', 'addon', 'Сметана', 40, 3),
  ('c5919626-af85-e47f-2282-e0b41c011d66', 'd1d857e1-7e43-91d0-a528-01301772d6bd', 'addon', 'Острый соус', 30, 4),
  ('f2904119-b11c-8463-8287-aad9f94122a8', '47bd0629-4534-3928-deb5-dbd5b3d44c48', 'addon', 'В бульоне', 50, 1),
  ('329eb7b5-af96-06de-ef8a-e99709a12de8', 'c74abef0-ffe7-0ea4-207f-ddf7d7eeabe4', 'size', 'Чайник 0,5 л', 0, 1),
  ('c594f779-88a2-6b89-d210-4ae1b6dbad67', 'c74abef0-ffe7-0ea4-207f-ddf7d7eeabe4', 'size', 'Чайник 1 л', 80, 2),
  ('786a87cb-c80c-fcd9-61fe-ebdd63b29413', 'c74abef0-ffe7-0ea4-207f-ddf7d7eeabe4', 'addon', 'Молоко', 20, 3),
  ('437191a5-1c94-5711-2037-fee2cdfefeef', 'c74abef0-ffe7-0ea4-207f-ddf7d7eeabe4', 'addon', 'Лимон', 30, 4),
  ('6f2b71a5-76e0-b662-185b-7f7236308c8b', '41267940-d700-6433-4ce0-e0c13dde901c', 'size', '0,5 л', 0, 1),
  ('dab5ceef-ab9e-1195-9a40-4215a669bade', '41267940-d700-6433-4ce0-e0c13dde901c', 'size', '1 л', 70, 2),
  ('c40cdb90-4119-58e7-0b62-ecc52143b2fe', '1c60ea4a-2166-8f3a-cf9e-3d3bf1d1ffe5', 'size', '0,5 л', 0, 1),
  ('858ef8ce-ab65-cfdd-0a69-9922ac4ef5b6', '1c60ea4a-2166-8f3a-cf9e-3d3bf1d1ffe5', 'size', '1 л', 80, 2);

insert into public.delivery_zones (id, name, fee, min_order, free_from, sort_order) values
  ('center', 'Центр', 150, 500, 2000, 1),
  ('outskirts', 'Окраины', 250, 500, 2000, 2);

insert into public.promo_codes (code, type, value, valid_until, max_uses, used_count) values
  ('SALAM15', 'percent', 15, null, null, 0),
  ('BOOZ100', 'fixed', 100, '2027-12-31T23:59:59+06:00', 100, 3),
  ('OLD2025', 'percent', 10, '2025-12-31T23:59:59+06:00', null, 0);

insert into public.settings (id, open_time, close_time, phone, address, banner_badge, banner_title, banner_text, min_order, free_from) values
  (1, '10:00', '23:00', '+996 700 123 456', 'Бишкек, ул. Киевская, 95', '−15% по промокоду SALAM15', 'Бешбармак как дома — привезём горячим', 'Плов, лагман, манты и самса по Бишкеку. Заказ за 2 минуты, без регистрации.', 500, 2000);
