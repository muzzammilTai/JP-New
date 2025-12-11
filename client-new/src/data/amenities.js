import {
    Snowflake, Wifi, Tv, Utensils, Bike, Waves,
    Tent, TreePine, PartyPopper, Gamepad2,
    Flame, Mic2, Home, ChefHat, Projector, Lock
} from 'lucide-react';

export const AMENITIES = [
    { key: 'airConditioning', label: 'Air Conditioning', icon: Snowflake },
    { key: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { key: 'tv', label: 'Smart TV', icon: Tv },
    { key: 'swimmingPool', label: 'Swimming Pool', icon: Waves },
    { key: 'indoorTheater', label: 'Indoor Theater', icon: Projector },
    { key: 'outdoorTheater', label: 'Outdoor Theater', icon: Projector },
    { key: 'gazebo', label: 'Gazebo Sitting', icon: Tent },
    { key: 'swing', label: 'Swing', icon: TreePine },
    { key: 'partyPlot', label: 'Party Plot', icon: PartyPopper },
    { key: 'kidsPlayArea', label: 'Kids Play Area', icon: Gamepad2 },
    { key: 'restaurant', label: 'Restaurant & Food', icon: Utensils },
    { key: 'barbecue', label: 'Barbeque Spot', icon: Flame },
    { key: 'bonfire', label: 'Bonfire Spot', icon: Flame },
    { key: 'karaoke', label: 'Karaoke', icon: Mic2 },
    { key: 'cottages', label: 'Cottages', icon: Home },
    { key: 'kitchen', label: 'Kitchen', icon: ChefHat },
    { key: 'atvBikes', label: 'ATV Bikes', icon: Bike },
    { key: 'privateParking', label: 'Private Parking', icon: Lock },
];

export const defaultAmenitiesState = () => AMENITIES.reduce((acc, a) => { acc[a.key] = false; return acc; }, {});
