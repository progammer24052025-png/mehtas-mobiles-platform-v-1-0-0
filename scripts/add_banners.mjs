import { initializeApp } from "firebase/app";
import { getDatabase, ref, push } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCYNISM_2KUBeXZ2dN6nROfchhJErsE4XQ",
  authDomain: "techstore-1aceb.firebaseapp.com",
  databaseURL: "https://techstore-1aceb-default-rtdb.firebaseio.com",
  projectId: "techstore-1aceb",
  storageBucket: "techstore-1aceb.firebasestorage.app",
  messagingSenderId: "323485983312",
  appId: "1:323485983312:web:2b35433dfbe136d6bbe755"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const banners = [
  {
    title: "iPhone 15 Pro Max",
    subtitle: "Titanium. So strong. So light. So Pro.",
    description: "Experience the power of A17 Pro chip and the all-new action button.",
    badge: "Special Offer",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=2070&auto=format&fit=crop",
    mobileImage: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=1000&auto=format&fit=crop",
    link: "/products/iphone-15-pro-max",
    position: 1,
    isActive: true
  },
  {
    title: "iPhone 16 Pro Max",
    subtitle: "Hello, Apple Intelligence.",
    description: "Built for Apple Intelligence. Featuring a stunning new design and the most advanced camera system yet.",
    badge: "New Arrival",
    image: "https://images.unsplash.com/photo-1727116193301-f3900223788a?q=80&w=2070&auto=format&fit=crop",
    mobileImage: "https://images.unsplash.com/photo-1727116193301-f3900223788a?q=80&w=1000&auto=format&fit=crop",
    link: "/products/iphone-16-pro-max",
    position: 2,
    isActive: true
  },
  {
    title: "iPhone 17 Pro Max",
    subtitle: "The Future is Here.",
    description: "Pre-book the most anticipated smartphone of 2025. Unmatched performance and revolutionary features.",
    badge: "Coming Soon",
    image: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=2070&auto=format&fit=crop",
    mobileImage: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=1000&auto=format&fit=crop",
    link: "/products/iphone-17-pro-max",
    position: 3,
    isActive: true
  }
];

async function addBanners() {
  const bannersRef = ref(db, "banners");
  for (const banner of banners) {
    await push(bannersRef, banner);
    console.log(`Added banner: ${banner.title}`);
  }
  process.exit(0);
}

addBanners().catch(err => {
  console.error(err);
  process.exit(1);
});
