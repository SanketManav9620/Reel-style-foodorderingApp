# Food reels library

Twelve vertical (9:16) food clips used as the demo reels feed. Each one is a
real kitchen/food shot, portrait-framed, so it fills a phone screen the way an
Instagram or TikTok reel does.

Served from `Frontend/public/videos/` at `/videos/reelNN.mp4` (the same files are
kept here in the repo-root `videos/` folder as the source library).

| File | Dish shown in the feed | Kitchen | Resolution | Size |
| --- | --- | --- | --- | --- |
| reel01.mp4 | Hyderabadi Dum Biryani | Royal Biryani House | 1080x1920 | 2.7 MB |
| reel02.mp4 | Flame-Grilled Double Cheeseburger | Burger Palace | 720x1280 | 9.4 MB |
| reel03.mp4 | Wood-Fired Margherita Pizza | Napoli Oven Co. | 1080x1920 | 8.6 MB |
| reel04.mp4 | Smoky Paneer Tikka Masala | Tandoor Tales | 720x1280 | 8.7 MB |
| reel05.mp4 | Crispy Masala Dosa | Dosa Junction | 720x1280 | 10.2 MB |
| reel06.mp4 | Tandoori Butter Naan Basket | Tandoor Tales | 1080x1920 | 7.9 MB |
| reel07.mp4 | Creamy Alfredo Penne | Napoli Oven Co. | 720x1280 | 7.8 MB |
| reel08.mp4 | Wok-Tossed Hakka Noodles | Wok and Roll | 720x1280 | 6.2 MB |
| reel09.mp4 | Steamed Chicken Momos | Wok and Roll | 1080x1920 | 5.7 MB |
| reel10.mp4 | Molten Chocolate Lava Cake | Sugar and Spoon | 720x1280 | 8.9 MB |
| reel11.mp4 | Iced Caramel Cold Coffee | The Liquid Lounge | 1080x1920 | 4.6 MB |
| reel12.mp4 | Berry Burst Mocktail | The Liquid Lounge | 1080x1920 | 9.4 MB |

Clips heavier than ~10 MB at full 1080p were taken at 720x1280 instead, which
still looks sharp on a phone and keeps the feed quick to load.

## Where they are wired up

- `Frontend/src/pages/user/UserFeed.jsx` — `demoReels`, all 12 reels in feed order
- `Frontend/src/pages/user/StorePage.jsx` — `storeCatalogMap` / `demoStoresMap`, 8 demo kitchens
- `Frontend/src/pages/Home.jsx` — `board`, 6 of the reels on the landing page

The older `video1.mp4`–`video4.mp4` and `food1.mp4`–`food3.mp4` files are left in
place but are no longer referenced by the app.

## Source and licence

All twelve clips are from [Pexels](https://www.pexels.com/) and are covered by the
[Pexels licence](https://www.pexels.com/license/): free to use commercially, no
attribution required, modification allowed. Credit is listed here anyway so the
original shot can always be traced back.

| File | Original clip |
| --- | --- |
| reel01.mp4 | https://www.pexels.com/video/delicious-indian-biryani-with-papad-and-raita-30044489/ |
| reel02.mp4 | https://www.pexels.com/video/sizzling-grilled-burger-with-flames-31176159/ |
| reel03.mp4 | https://www.pexels.com/video/sliced-neapolitan-margherita-pizza-on-wooden-board-30627970/ |
| reel04.mp4 | https://www.pexels.com/video/delicious-indian-paneer-tikka-cooking-in-pan-30044482/ |
| reel05.mp4 | https://www.pexels.com/video/street-vendor-cooking-traditional-dosa-30115751/ |
| reel06.mp4 | https://www.pexels.com/video/traditional-tandoor-naan-bread-baking-process-41065240/ |
| reel07.mp4 | https://www.pexels.com/video/delicious-creamy-italian-pasta-recipe-30044761/ |
| reel08.mp4 | https://www.pexels.com/video/delicious-stir-fried-noodles-in-a-wok-34711974/ |
| reel09.mp4 | https://www.pexels.com/video/steaming-chinese-dumplings-in-a-kitchen-34104318/ |
| reel10.mp4 | https://www.pexels.com/video/decadent-chocolate-cake-with-pouring-ganache-30335428/ |
| reel11.mp4 | https://www.pexels.com/video/barista-pouring-cold-coffee-into-glass-35035084/ |
| reel12.mp4 | https://www.pexels.com/video/vibrant-drink-pouring-in-slow-motion-32698841/ |

## Adding more

Drop a vertical `.mp4` into `Frontend/public/videos/`, then add an entry to
`demoReels` in `UserFeed.jsx` with `videoUrl: '/videos/<file>.mp4'`. Portrait
framing (taller than wide) matters most — landscape clips get letterboxed in the
fullscreen feed.
