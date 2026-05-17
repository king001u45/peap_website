/**
 * PEAP Technologies — Service price list
 *
 * Edit amounts in Uganda Shillings (UGX) only.
 * USD is shown automatically in the UI via formatPrice() (live exchange rate).
 *
 * Rough guide at ~3,700 UGX/USD: 370,000 UGX ≈ $100
 */

// ── Main services catalog (Services page) ─────────────────────────────────────
export const CATALOG_SERVICES = [
  {
    id: 1,
    name: 'Smartphone Screen Replacement',
    description:
      'Professional screen replacement for all smartphone brands including iPhone, Samsung, Huawei, and more',
    category: 'phone',
    priceUgx: 330_000,
    estimated_time: 60,
    icon: 'smartphone',
  },
  {
    id: 2,
    name: 'Laptop Battery Replacement',
    description: 'Replace old or faulty laptop batteries with genuine or compatible parts',
    category: 'computer',
    priceUgx: 296_000,
    estimated_time: 45,
    icon: 'battery',
  },
  {
    id: 3,
    name: 'Tablet Glass Repair',
    description: 'Repair cracked or broken tablet screens for iPad, Samsung Galaxy Tab, and other tablets',
    category: 'tablet',
    priceUgx: 481_000,
    estimated_time: 90,
    icon: 'tablet',
  },
  {
    id: 4,
    name: 'Speaker Repair & Reconing',
    description: 'Repair blown speakers, recone woofers, and fix audio distortion issues',
    category: 'audio',
    priceUgx: 222_000,
    estimated_time: 120,
    icon: 'speaker',
  },
  {
    id: 5,
    name: 'Fan Motor Replacement',
    description: 'Replace faulty fan motors in ceiling fans, standing fans, and ventilation systems',
    category: 'appliance',
    priceUgx: 185_000,
    estimated_time: 60,
    icon: 'fan',
  },
  {
    id: 6,
    name: 'TV Screen Repair',
    description: 'Fix LED/LCD/OLED TV screens, backlight issues, and display problems',
    category: 'display',
    priceUgx: 555_000,
    estimated_time: 180,
    icon: 'tv',
  },
  {
    id: 7,
    name: 'Headphone Jack Repair',
    description: 'Fix broken headphone jacks, charging ports, and audio connectivity issues',
    category: 'audio',
    priceUgx: 148_000,
    estimated_time: 30,
    icon: 'headphones',
  },
  {
    id: 8,
    name: 'Computer Hard Drive Recovery',
    description: 'Data recovery and hard drive replacement services for desktops and laptops',
    category: 'computer',
    priceUgx: 370_000,
    estimated_time: 240,
    icon: 'harddrive',
  },
  {
    id: 9,
    name: 'Printer Maintenance',
    description: 'Cleaning, calibration, and repair services for inkjet and laser printers',
    category: 'other',
    priceUgx: 167_000,
    estimated_time: 60,
    icon: 'printer',
  },
  {
    id: 10,
    name: 'Camera Lens Repair',
    description: 'Repair camera lenses, sensor cleaning, and focus mechanism fixes',
    category: 'other',
    priceUgx: 333_000,
    estimated_time: 90,
    icon: 'camera',
  },
  {
    id: 11,
    name: 'Monitor Display Issues',
    description: 'Fix flickering, dead pixels, color issues, and backlight problems in monitors',
    category: 'display',
    priceUgx: 296_000,
    estimated_time: 120,
    icon: 'monitor',
  },
  {
    id: 12,
    name: 'General Electronics Diagnosis',
    description: 'Complete diagnostic service to identify issues with any electronic device',
    category: 'other',
    priceUgx: 111_000,
    estimated_time: 30,
    icon: 'search',
  },
]

// ── Repair category pages (/repair/*) ───────────────────────────────────────
export const REPAIR_SERVICES = {
  mobiles: [
    { name: 'Screen Replacement', desc: 'Cracked or broken screens for all brands', priceUgx: 330_000 },
    { name: 'Battery Replacement', desc: 'Original and compatible batteries', priceUgx: 222_000 },
    { name: 'Charging Port Repair', desc: 'Fix loose or broken charging ports', priceUgx: 185_000 },
    { name: 'Water Damage Repair', desc: 'Complete diagnostic and cleaning service', priceUgx: 296_000 },
    { name: 'Camera Repair', desc: 'Front and rear camera replacements', priceUgx: 259_000 },
    { name: 'Speaker/Mic Repair', desc: 'Audio issues and replacements', priceUgx: 204_000 },
    { name: 'Software Issues', desc: 'OS updates, virus removal, data recovery', priceUgx: 167_000 },
    { name: 'Tablet Screen Repair', desc: 'iPad and Android tablet screens', priceUgx: 481_000 },
  ],
  laptops: [
    { name: 'Screen Replacement', desc: 'LCD, LED, and touch screen repairs', priceUgx: 555_000 },
    { name: 'Keyboard Replacement', desc: 'Individual keys or full keyboard', priceUgx: 296_000 },
    { name: 'Battery Replacement', desc: 'Genuine laptop batteries', priceUgx: 333_000 },
    { name: 'Hard Drive Upgrade', desc: 'HDD to SSD conversion and upgrades', priceUgx: 370_000 },
    { name: 'RAM Upgrade', desc: 'Memory expansion for better performance', priceUgx: 259_000 },
    { name: 'Virus Removal', desc: 'Complete malware and virus cleanup', priceUgx: 222_000 },
    { name: 'Data Recovery', desc: 'Recover lost or deleted files', priceUgx: 481_000 },
    { name: 'Motherboard Repair', desc: 'Component-level repairs', priceUgx: 666_000 },
  ],
  speakers: [
    { name: 'Speaker Reconing', desc: 'Repair blown woofers and speakers', priceUgx: 296_000 },
    { name: 'Amplifier Repair', desc: 'Fix power and audio amplifiers', priceUgx: 370_000 },
    { name: 'Headphone Jack Repair', desc: 'Replace broken audio jacks', priceUgx: 148_000 },
    { name: 'Bluetooth Module', desc: 'Wireless connectivity repairs', priceUgx: 222_000 },
    { name: 'Cable Replacement', desc: 'Audio and power cable repairs', priceUgx: 111_000 },
    { name: 'Volume Control Repair', desc: 'Fix potentiometers and controls', priceUgx: 167_000 },
    { name: 'Sound System Setup', desc: 'Installation and calibration', priceUgx: 333_000 },
    { name: 'Microphone Repair', desc: 'Studio and device mic repairs', priceUgx: 185_000 },
  ],
  tvs: [
    { name: 'Screen Replacement', desc: 'All types of TV screens', priceUgx: 1_110_000 },
    { name: 'Backlight Repair', desc: 'LED backlight strip replacement', priceUgx: 555_000 },
    { name: 'Power Supply Repair', desc: 'Fix power board issues', priceUgx: 370_000 },
    { name: 'HDMI Port Repair', desc: 'Replace damaged ports', priceUgx: 296_000 },
    { name: 'Sound Issues', desc: 'Internal speaker repairs', priceUgx: 333_000 },
    { name: 'Smart TV Software', desc: 'Firmware updates and fixes', priceUgx: 222_000 },
    { name: 'Monitor Calibration', desc: 'Color and display settings', priceUgx: 259_000 },
    { name: 'Stand/Mount Repair', desc: 'Wall mount and stand fixes', priceUgx: 185_000 },
  ],
  fans: [
    { name: 'Fan Motor Replacement', desc: 'Ceiling and standing fans', priceUgx: 185_000 },
    { name: 'Regulator Repair', desc: 'Speed control and regulators', priceUgx: 111_000 },
    { name: 'Capacitor Replacement', desc: 'Fix starting issues', priceUgx: 95_000 },
    { name: 'Blade Balancing', desc: 'Reduce noise and wobble', priceUgx: 130_000 },
    { name: 'Small Appliance Repair', desc: 'Irons, kettles, blenders', priceUgx: 148_000 },
    { name: 'Wiring Repair', desc: 'Electrical safety checks', priceUgx: 167_000 },
    { name: 'Remote Control Repair', desc: 'Universal remote programming', priceUgx: 111_000 },
    { name: 'Power Tool Repair', desc: 'Drills, saws, and more', priceUgx: 222_000 },
  ],
  programming: [
    { name: 'Arduino Programming', desc: 'Custom sketches and libraries', priceUgx: 296_000 },
    { name: 'Raspberry Pi Setup', desc: 'OS installation and configuration', priceUgx: 259_000 },
    { name: 'Firmware Development', desc: 'Custom firmware for devices', priceUgx: 555_000 },
    { name: 'PCB Design', desc: 'Circuit board design and layout', priceUgx: 740_000 },
    { name: 'IoT Solutions', desc: 'Smart home and automation', priceUgx: 481_000 },
    { name: 'Sensor Integration', desc: 'Temperature, motion, and more', priceUgx: 333_000 },
    { name: 'Microcontroller Repair', desc: 'ESP32, STM32, PIC repairs', priceUgx: 222_000 },
    { name: 'Code Debugging', desc: 'Fix and optimize your code', priceUgx: 370_000 },
  ],
}

/** Resolve price in UGX from catalog or API payload (supports legacy `price` field). */
export function getServicePriceUgx(service) {
  if (service?.priceUgx != null) return service.priceUgx
  if (service?.price != null) return Number(service.price)
  return 0
}
