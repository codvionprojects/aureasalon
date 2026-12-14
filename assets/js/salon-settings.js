// Portfolio concept: booking is a demo, and location, opening hours and prices are illustrative.
    const salon = {
      email: '',
      address: ['Gulberg, Lahore', 'Pakistan'],
      city: 'Lahore',
      currency: 'PKR',
      zone: 'Asia/Karachi',
      firstHour: 10,
      closingHour: 19,
      closedDay: 1 // Day off (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
    };
    // Each service has an ID, a name, the starting price in PKR and the time in minutes.
    const menu = [
      { group:'Cut & Style', items:[
        ['cut', 'Signature haircut', 5500, 60],
        ['blow', 'Wash and blow dry', 3500, 45],
        ['curl', 'Curl shaping & styling', 6500, 75]
      ]},
      { group:'Colour', items:[
        ['colour', 'All over colour', 9500, 120],
        ['balayage', 'Balayage', 18000, 180],
        ['gloss', 'Toner & gloss', 6000, 60]
      ]},
      { group:'Hair Treatments', items:[
        ['repair', 'Bond repair treatment', 4500, 45],
        ['hydration', 'Deep hydration mask', 3500, 30],
        ['scalp', 'Scalp cleanse & massage', 4000, 45]
      ]},
      { group:'Bridal & Occasion', items:[
        ['updo', 'Occasion styling', 8000, 75],
        ['trial', 'Bridal trial', 10500, 90],
        ['bridal', 'Wedding day styling', 22000, 120]
      ]}
    ];
    const consultation = ['consult', 'Personal consultation', 0, 20];
