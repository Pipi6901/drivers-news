import type { CategorySlug } from '../config';

interface TopicCover {
  src: string;
  width: number;
  height: number;
  position: string;
  title: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
}

// Topic covers are independent of article photos, including for currently empty topics.
export const TOPIC_COVERS = {
  "cdl-rules-fmcsa": {
    "src": "/images/topics/cdl-rules-fmcsa.jpg",
    "width": 1280,
    "height": 640,
    "position": "50% 0%",
    "title": "Weigh station at Interstate 95 (I-95) - panoramio.jpg",
    "author": "qwesy qwesy",
    "source": "https://commons.wikimedia.org/wiki/File:Weigh_station_at_Interstate_95_(I-95)_-_panoramio.jpg",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
  },
  "getting-your-cdl": {
    "src": "/images/topics/getting-your-cdl.jpg",
    "width": 1280,
    "height": 446,
    "position": "50% 50%",
    "title": "Trainco Truck Driving Schools truck Superior Township Michigan.JPG",
    "author": "Dwight Burdette",
    "source": "https://commons.wikimedia.org/wiki/File:Trainco_Truck_Driving_Schools_truck_Superior_Township_Michigan.JPG",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
  },
  "pay-jobs": {
    "src": "/images/topics/pay-jobs.jpg",
    "width": 1280,
    "height": 853,
    "position": "50% 70%",
    "title": "Highway 395, Indio, United States (Unsplash).jpg",
    "author": "Robson Hatsukami Morgan robsonhmorgan",
    "source": "https://commons.wikimedia.org/wiki/File:Highway_395,_Indio,_United_States_(Unsplash).jpg",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en"
  },
  "carrier-news": {
    "src": "/images/topics/carrier-news.jpg",
    "width": 1280,
    "height": 854,
    "position": "50% 55%",
    "title": "Choura Events Semi Truck at their Torrance Warehouse.jpg",
    "author": "Vision360media",
    "source": "https://commons.wikimedia.org/wiki/File:Choura_Events_Semi_Truck_at_their_Torrance_Warehouse.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "accidents-road-news": {
    "src": "/images/topics/accidents-road-news.jpg",
    "width": 1280,
    "height": 749,
    "position": "50% 75%",
    "title": "Interstate 95 North in Stafford County (September 2023) 02.jpg",
    "author": "DiscoA340",
    "source": "https://commons.wikimedia.org/wiki/File:Interstate_95_North_in_Stafford_County_(September_2023)_02.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "trucks-equipment": {
    "src": "/images/topics/trucks-equipment.jpg",
    "width": 1280,
    "height": 960,
    "position": "50% 55%",
    "title": "Peterbilt 579 Lone Pine 2018-04-07 California 01.jpg",
    "author": "Agnieszka Kwiecień, Nova",
    "source": "https://commons.wikimedia.org/wiki/File:Peterbilt_579_Lone_Pine_2018-04-07_California_01.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "owner-operator": {
    "src": "/images/topics/owner-operator.jpg",
    "width": 1280,
    "height": 872,
    "position": "50% 100%",
    "title": "Truck Florida.jpg",
    "author": "Thomas Schilling",
    "source": "https://commons.wikimedia.org/wiki/File:Truck_Florida.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "life-on-the-road": {
    "src": "/images/topics/life-on-the-road.jpg",
    "width": 1280,
    "height": 853,
    "position": "50% 100%",
    "title": "Twilight at a truck stop in Minnesota.jpg",
    "author": "Andywallxyz",
    "source": "https://commons.wikimedia.org/wiki/File:Twilight_at_a_truck_stop_in_Minnesota.jpg",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0"
  }
} satisfies Record<CategorySlug, TopicCover>;
