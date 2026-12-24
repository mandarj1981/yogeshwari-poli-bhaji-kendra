// Update business details here whenever needed.
export const BUSINESS = {
  name: 'Yogeshwari Poli Bhaji Kendra',
  phoneDisplay: '7507963476',
  whatsapp: '917507963476', // Country code + number, no + or spaces
  address: 'Manohar Gole Banglow, Gala No. 2 & 3, Kulgaon, MIDC Road, Badlapur, Thane - 421503, Maharashtra',
  lunchTime: '12:30 PM – 1:30 PM',
  dinnerTime: '8:30 PM – 9:30 PM'
};

export const MENU = [
  {
    name: 'Full Tiffin',
    price: 120,
    description: 'A complete, satisfying homemade meal.',
    items: ['Dal', 'Rice', 'Seasonal subji', '3 chapatis', 'Papad'],
    featured: true
  },
  {
    name: 'Mini Tiffin',
    price: 60,
    description: 'A lighter meal, just the way you like it.',
    choices: [
      'Seasonal subji with 3 chapatis',
      'Dal with rice'
    ],
    featured: false
  }
];