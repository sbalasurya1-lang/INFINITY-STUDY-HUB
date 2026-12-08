export interface RegionState {
  name: string;
  stateName?: string;
  districts: string[];
}

export interface CountryData {
  name: string;
  countryName?: string;
  code: string;
  countryCode?: string;
  states: RegionState[];
}

export const COUNTRIES_DATA: CountryData[] = [
  {
    name: 'India',
    code: 'IN',
    states: [
      {
        name: 'Kerala',
        districts: [
          'Ernakulam',
          'Thiruvananthapuram',
          'Kozhikode',
          'Thrissur',
          'Kollam',
          'Palakkad',
          'Malappuram',
          'Kannur',
          'Kottayam',
          'Alappuzha',
          'Idukki',
          'Pathanamthitta',
          'Wayanad',
          'Kasaragod'
        ]
      },
      {
        name: 'Tamil Nadu',
        districts: [
          'Chennai',
          'Coimbatore',
          'Madurai',
          'Tiruchirappalli',
          'Salem',
          'Tirunelveli',
          'Erode',
          'Vellore',
          'Thanjavur',
          'Kanchipuram',
          'Dindigul',
          'Cuddalore',
          'Kanyakumari',
          'Tiruppur'
        ]
      },
      {
        name: 'Karnataka',
        districts: [
          'Bengaluru Urban',
          'Bengaluru Rural',
          'Mysuru',
          'Mangaluru (Dakshina Kannada)',
          'Belagavi',
          'Hubballi-Dharwad',
          'Kalaburagi',
          'Ballari',
          'Udupi',
          'Shivamogga',
          'Tumakuru',
          'Hassan'
        ]
      },
      {
        name: 'Maharashtra',
        districts: [
          'Mumbai City',
          'Mumbai Suburban',
          'Pune',
          'Nagpur',
          'Thane',
          'Nashik',
          'Aurangabad (Chhatrapati Sambhajinagar)',
          'Solapur',
          'Kolhapur',
          'Amravati',
          'Navi Mumbai'
        ]
      },
      {
        name: 'Delhi (NCT)',
        districts: [
          'Central Delhi',
          'New Delhi',
          'North Delhi',
          'South Delhi',
          'East Delhi',
          'West Delhi',
          'North East Delhi',
          'North West Delhi',
          'South East Delhi',
          'South West Delhi',
          'Shahdara'
        ]
      },
      {
        name: 'Uttar Pradesh',
        districts: [
          'Lucknow',
          'Kanpur Nagar',
          'Varanasi',
          'Noida (Gautam Buddha Nagar)',
          'Ghaziabad',
          'Prayagraj (Allahabad)',
          'Agra',
          'Meerut',
          'Gorakhpur',
          'Bareilly',
          'Aligarh',
          'Mathura'
        ]
      },
      {
        name: 'Gujarat',
        districts: [
          'Ahmedabad',
          'Surat',
          'Vadodara',
          'Rajkot',
          'Bhavnagar',
          'Jamnagar',
          'Gandhinagar',
          'Junagadh',
          'Anand',
          'Kutch'
        ]
      },
      {
        name: 'West Bengal',
        districts: [
          'Kolkata',
          'North 24 Parganas',
          'South 24 Parganas',
          'Howrah',
          'Hooghly',
          'Darjeeling',
          'Siliguri',
          'Paschim Medinipur',
          'Purba Medinipur',
          'Murshidabad'
        ]
      },
      {
        name: 'Rajasthan',
        districts: [
          'Jaipur',
          'Jodhpur',
          'Udaipur',
          'Kota',
          'Ajmer',
          'Bikaner',
          'Alwar',
          'Bhilwara',
          'Sikar',
          'Bharatpur'
        ]
      },
      {
        name: 'Telangana',
        districts: [
          'Hyderabad',
          'Rangareddy',
          'Medchal-Malkajgiri',
          'Warangal',
          'Nizamabad',
          'Karimnagar',
          'Khammam',
          'Nalgonda'
        ]
      },
      {
        name: 'Andhra Pradesh',
        districts: [
          'Visakhapatnam',
          'Vijayawada (NTR)',
          'Guntur',
          'Tirupati',
          'Kurnool',
          'Nellore',
          'Kakinada',
          'Anantapur'
        ]
      },
      {
        name: 'Punjab',
        districts: [
          'Ludhiana',
          'Amritsar',
          'Jalandhar',
          'Patiala',
          'Bathinda',
          'Mohali (SAS Nagar)',
          'Hoshiarpur',
          'Pathankot'
        ]
      },
      {
        name: 'Haryana',
        districts: [
          'Gurugram',
          'Faridabad',
          'Panipat',
          'Ambala',
          'Karnal',
          'Hisar',
          'Rohtak',
          'Sonipat',
          'Panchkula'
        ]
      },
      {
        name: 'Madhya Pradesh',
        districts: [
          'Indore',
          'Bhopal',
          'Jabalpur',
          'Gwalior',
          'Ujjain',
          'Sagar',
          'Dewas',
          'Satna'
        ]
      },
      {
        name: 'Bihar',
        districts: [
          'Patna',
          'Gaya',
          'Bhagalpur',
          'Muzaffarpur',
          'Purnia',
          'Darbhanga',
          'Begusarai',
          'Nalanda'
        ]
      },
      {
        name: 'Odisha',
        districts: [
          'Bhubaneswar (Khurda)',
          'Cuttack',
          'Rourkela (Sundargarh)',
          'Puri',
          'Sambalpur',
          'Balasore',
          'Berhampur (Ganjam)'
        ]
      },
      {
        name: 'Assam',
        districts: [
          'Guwahati (Kamrup Metro)',
          'Dibrugarh',
          'Silchar (Cachar)',
          'Jorhat',
          'Nagaon',
          'Tezpur (Sonitpur)'
        ]
      },
      {
        name: 'Goa',
        districts: [
          'North Goa (Panaji)',
          'South Goa (Margao)'
        ]
      },
      {
        name: 'Himachal Pradesh',
        districts: [
          'Shimla',
          'Kangra (Dharamshala)',
          'Mandi',
          'Solan',
          'Kullu',
          'Hamirpur'
        ]
      },
      {
        name: 'Jammu & Kashmir',
        districts: [
          'Srinagar',
          'Jammu',
          'Anantnag',
          'Baramulla',
          'Udhampur',
          'Kathua'
        ]
      }
    ]
  },
  {
    name: 'United States',
    code: 'US',
    states: [
      {
        name: 'California',
        districts: ['Los Angeles County', 'San Francisco County', 'Santa Clara County', 'San Diego County', 'Orange County', 'Alameda County']
      },
      {
        name: 'New York',
        districts: ['New York City (Manhattan)', 'Brooklyn (Kings)', 'Queens', 'Bronx', 'Nassau County', 'Suffolk County', 'Westchester County']
      },
      {
        name: 'Texas',
        districts: ['Harris County (Houston)', 'Dallas County', 'Travis County (Austin)', 'Bexar County (San Antonio)', 'Tarrant County (Fort Worth)']
      },
      {
        name: 'Washington',
        districts: ['King County (Seattle)', 'Pierce County (Tacoma)', 'Snohomish County', 'Spokane County']
      },
      {
        name: 'Florida',
        districts: ['Miami-Dade County', 'Broward County', 'Orange County (Orlando)', 'Hillsborough County (Tampa)', 'Palm Beach County']
      },
      {
        name: 'Illinois',
        districts: ['Cook County (Chicago)', 'DuPage County', 'Lake County', 'Will County']
      }
    ]
  },
  {
    name: 'United Kingdom',
    code: 'UK',
    states: [
      {
        name: 'England',
        districts: ['Greater London', 'Greater Manchester', 'West Midlands (Birmingham)', 'West Yorkshire (Leeds)', 'Merseyside (Liverpool)', 'Bristol']
      },
      {
        name: 'Scotland',
        districts: ['City of Edinburgh', 'Glasgow City', 'Aberdeen City', 'Dundee City']
      },
      {
        name: 'Wales',
        districts: ['Cardiff', 'Swansea', 'Newport', 'Wrexham']
      },
      {
        name: 'Northern Ireland',
        districts: ['Belfast', 'Derry and Strabane', 'Lisburn and Castlereagh']
      }
    ]
  },
  {
    name: 'United Arab Emirates',
    code: 'AE',
    states: [
      {
        name: 'Emirates',
        districts: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain']
      }
    ]
  },
  {
    name: 'Canada',
    code: 'CA',
    states: [
      {
        name: 'Ontario',
        districts: ['Toronto', 'Ottawa', 'Mississauga', 'Brampton', 'Hamilton', 'York Region']
      },
      {
        name: 'British Columbia',
        districts: ['Vancouver', 'Surrey', 'Burnaby', 'Richmond', 'Victoria']
      },
      {
        name: 'Alberta',
        districts: ['Calgary', 'Edmonton', 'Red Deer', 'Lethbridge']
      },
      {
        name: 'Quebec',
        districts: ['Montreal', 'Quebec City', 'Laval', 'Gatineau']
      }
    ]
  },
  {
    name: 'Australia',
    code: 'AU',
    states: [
      {
        name: 'New South Wales',
        districts: ['Sydney Metropolitan', 'Newcastle', 'Central Coast', 'Wollongong']
      },
      {
        name: 'Victoria',
        districts: ['Melbourne Metropolitan', 'Geelong', 'Ballarat', 'Bendigo']
      },
      {
        name: 'Queensland',
        districts: ['Brisbane', 'Gold Coast', 'Sunshine Coast', 'Townsville', 'Cairns']
      }
    ]
  },
  {
    name: 'Singapore',
    code: 'SG',
    states: [
      {
        name: 'Singapore Regions',
        districts: ['Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region']
      }
    ]
  },
  {
    name: 'Saudi Arabia',
    code: 'SA',
    states: [
      {
        name: 'Riyadh Province',
        districts: ['Riyadh City', 'Al Kharj', 'Ad Diriyah']
      },
      {
        name: 'Makkah Province',
        districts: ['Jeddah', 'Makkah City', 'Taif']
      },
      {
        name: 'Eastern Province',
        districts: ['Dammam', 'Khobar', 'Jubail', 'Dhahran']
      }
    ]
  },
  {
    name: 'Germany',
    code: 'DE',
    states: [
      {
        name: 'Bavaria',
        districts: ['Munich (München)', 'Nuremberg (Nürnberg)', 'Augsburg', 'Regensburg']
      },
      {
        name: 'Berlin',
        districts: ['Mitte', 'Pankow', 'Charlottenburg-Wilmersdorf', 'Friedrichshain-Kreuzberg']
      },
      {
        name: 'North Rhine-Westphalia',
        districts: ['Cologne (Köln)', 'Düsseldorf', 'Dortmund', 'Essen', 'Bonn']
      }
    ]
  },
  {
    name: 'France',
    code: 'FR',
    states: [
      {
        name: 'Île-de-France',
        districts: ['Paris', 'Hauts-de-Seine', 'Seine-Saint-Denis', 'Val-de-Marne', 'Yvelines']
      },
      {
        name: 'Auvergne-Rhône-Alpes',
        districts: ['Lyon', 'Grenoble', 'Saint-Étienne', 'Annecy']
      }
    ]
  }
];

export const DEFAULT_COUNTRY = 'India';
export const DEFAULT_STATE = 'Kerala';
export const DEFAULT_DISTRICT = 'Ernakulam';
