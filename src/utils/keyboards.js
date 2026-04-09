// Keyboard layouts for different languages and character sets
export const KEYBOARDS = {
  english: {
    label: 'EN',
    rows: [
      ['q','w','e','r','t','y','u','i','o','p'],
      ['a','s','d','f','g','h','j','k','l'],
      ['z','x','c','v','b','n','m'],
    ],
  },
  englishUpper: {
    label: 'EN',
    rows: [
      ['Q','W','E','R','T','Y','U','I','O','P'],
      ['A','S','D','F','G','H','J','K','L'],
      ['Z','X','C','V','B','N','M'],
    ],
  },
  hebrew: {
    label: 'עב',
    rows: [
      ['ק','ר','א','ט','ו','ן','ם','פ'],
      ['ש','ד','ג','כ','ע','י','ח','ל','ך','ף'],
      ['ז','ס','ב','ה','נ','מ','צ','ת','ץ'],
    ],
  },
  digits: {
    label: '123',
    rows: [
      ['1','2','3','4','5','6','7','8','9','0'],
      ['.',',','!','?','@','#','$','%','&','*'],
      ['(',')','-','_','=','+','[',']','{','}'],
      ['/','\\',':',';','"',"'",'<','>','~','`'],
    ],
  },
  emoji: {
    label: '😀',
    rows: [
      ['😀','😂','😍','🥺','😎','🤔','😱','🥳','😴','🤗'],
      ['👍','👎','👏','🙌','💪','🤝','✌️','🤞','👋','🖐️'],
      ['❤️','💔','⭐','🔥','💯','✅','❌','⚡','🎉','🎶'],
      ['🌍','🌈','☀️','🌙','🍕','🍎','⚽','🎮','📱','💻'],
    ],
  },
};

// Available font families
export const FONTS = ['Arial', 'Courier New', 'Georgia', 'Times New Roman', 'Verdana'];

// Available font sizes in pixels
export const SIZES = [12, 16, 20, 24, 32];

// Available text colors
export const COLORS = [
  '#000000', '#FFFFFF', '#FF0000', '#00AA00',
  '#0000FF', '#FF8800', '#AA00AA', '#00AAAA',
  '#FFD700', '#FF69B4', '#8B4513', '#708090',
];
