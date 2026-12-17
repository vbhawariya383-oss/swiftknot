export type ToolCategoryId = 'image' | 'text' | 'calculator' | 'utility';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolMeta {
  slug: string;
  name: string;
  category: ToolCategoryId;
  categoryLabel: string;
  categoryPath: string;
  shortDescription: string;
  seoTitle: string;
  seoDescription: string;
  popular?: boolean;
  recent?: boolean;
  keywords: string[];
  steps: string[];
  benefits: { title: string; detail: string }[];
  useCases: string[];
  faqs: ToolFaq[];
  relatedSlugs: string[];
}

export interface CategoryMeta {
  id: ToolCategoryId | 'pdf';
  name: string;
  path: string;
  headline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'image',
    name: 'Image Tools',
    path: '/image-tools',
    headline: 'Browser-Based Image Tools',
    description:
      'Compress, resize, and convert JPG, PNG, and WebP files directly in your browser without uploading photos to external servers.',
    seoTitle: 'Free Online Image Tools – Compress, Resize & Convert | SwiftKnot',
    seoDescription:
      'Compress, resize, and convert JPG, PNG, and WebP images privately in your browser. Zero uploads, instant preview, and free downloads on SwiftKnot.',
  },
  {
    id: 'text',
    name: 'Text Tools',
    path: '/text-tools',
    headline: 'Writing & Developer Text Tools',
    description:
      'Count words, adjust text casing, reverse strings, format JSON payloads, and encode or decode Base64 text in seconds.',
    seoTitle: 'Free Online Text & Developer Tools – Word Counter, JSON & Base64 | SwiftKnot',
    seoDescription:
      'Analyze text length, convert letter cases, reverse lines, validate JSON, and encode or decode Base64 strings cleanly online with SwiftKnot.',
  },
  {
    id: 'calculator',
    name: 'Calculators',
    path: '/calculators',
    headline: 'Everyday & Metric Calculators',
    description:
      'Run exact age calculations, percentage changes, body mass index estimates, and unit conversions with transparent formulas.',
    seoTitle: 'Free Online Calculators – Age, Percentage, BMI & Unit Converter | SwiftKnot',
    seoDescription:
      'Calculate exact age, percentage increases, BMI scores, and length, weight, temperature, or volume conversions accurately on SwiftKnot.',
  },
  {
    id: 'utility',
    name: 'Utility Tools',
    path: '/all-tools?category=utility',
    headline: 'Security, QR & Color Utilities',
    description:
      'Create downloadable QR codes, generate cryptographically strong passwords locally, and inspect HEX, RGB, and HSL color values.',
    seoTitle: 'Free Online Utility Tools – QR Code, Password & Color Picker | SwiftKnot',
    seoDescription:
      'Generate custom QR codes, create strong browser-generated passwords, and copy HEX, RGB, and HSL color values freely with SwiftKnot.',
  },
];

export const TOOLS_CATALOG: ToolMeta[] = [
  {
    slug: 'image-compressor',
    name: 'Image Compressor',
    category: 'image',
    categoryLabel: 'Image Tools',
    categoryPath: '/image-tools',
    shortDescription:
      'Reduce JPG, PNG, and WebP file sizes using client-side Canvas compression with live before-and-after previews.',
    seoTitle: 'Image Compressor – Reduce JPG, PNG & WebP Size Free | SwiftKnot',
    seoDescription:
      'Compress JPG, PNG, and WebP images directly in your browser. Adjust quality, compare file sizes side by side, and download optimized images free.',
    popular: true,
    keywords: ['compress image', 'reduce jpg size', 'webp compressor', 'optimize photo'],
    steps: [
      'Upload or drag and drop a JPG, PNG, or WebP image into the workspace.',
      'Adjust the quality slider and choose your preferred output encoding.',
      'Compare the original and compressed previews alongside exact file size savings.',
      'Click Download Compressed Image to save the optimized file to your device.',
    ],
    benefits: [
      {
        title: '100% Private Local Processing',
        detail:
          'Your photos are encoded using your browser’s HTML5 Canvas API and never leave your computer or phone.',
      },
      {
        title: 'Exact Byte-Size Comparison',
        detail:
          'See original size, compressed size, and percentage reduction in real time before saving.',
      },
      {
        title: 'Faster Web Pages & Emails',
        detail:
          'Smaller image payloads boost Core Web Vitals, reduce mobile data usage, and clear attachment limits.',
      },
    ],
    useCases: [
      'Shrinking hero banners and blog images before publishing to improve page speed.',
      'Compressing camera photos to stay under portal or email attachment size caps.',
      'Converting heavy PNG screenshots into lightweight WebP assets for modern web apps.',
    ],
    faqs: [
      {
        question: 'Are my images uploaded to a server during compression?',
        answer:
          'No. SwiftKnot compresses images completely inside your browser using the HTML5 Canvas API. No files are transmitted over the network.',
      },
      {
        question: 'Why does converting PNG to WebP or JPEG save more space?',
        answer:
          'PNG uses lossless compression, which keeps every pixel untouched. Choosing WebP or JPEG with a quality setting around 80% removes imperceptible color detail to cut file size dramatically.',
      },
      {
        question: 'What quality level works best for websites?',
        answer:
          'For most photographs and blog graphics, a quality setting between 75% and 85% offers strong file size savings without noticeable visual artifacts.',
      },
    ],
    relatedSlugs: ['image-resizer', 'image-format-converter', 'color-picker'],
  },
  {
    slug: 'image-resizer',
    name: 'Image Resizer',
    category: 'image',
    categoryLabel: 'Image Tools',
    categoryPath: '/image-tools',
    shortDescription:
      'Resize any image to exact pixel dimensions with optional aspect-ratio locking and social media presets.',
    seoTitle: 'Image Resizer – Change Image Dimensions Online Free | SwiftKnot',
    seoDescription:
      'Resize images to custom width and height in pixels right in your browser. Lock aspect ratio, preview output, and download cleanly with SwiftKnot.',
    popular: true,
    keywords: ['resize image', 'change image dimensions', 'pixel resizer', 'scale photo'],
    steps: [
      'Select or drop an image file from your computer or mobile gallery.',
      'Enter your target width and height in pixels, or pick a quick preset dimension.',
      'Keep Lock Aspect Ratio enabled to prevent stretching or distortion.',
      'Review the scaled dimensions and click Download Resized Image.',
    ],
    benefits: [
      {
        title: 'Aspect-Ratio Protection',
        detail:
          'Automatic proportional calculation keeps portraits, screenshots, and product shots free of warping.',
      },
      {
        title: 'High-Quality Canvas Scaling',
        detail:
          'Uses high-quality browser image smoothing so downscaled graphics stay crisp and readable.',
      },
      {
        title: 'Instant Social & Web Presets',
        detail:
          'Quickly snap to 1920×1080, 1280×720, 1080×1080, or 800×600 without manual math.',
      },
    ],
    useCases: [
      'Preparing 1080×1080 square product photos for online storefronts.',
      'Downscaling 4K camera exports to 1280px wide for slide decks and documentation.',
      'Resizing profile avatars or newsletter headers to exact template dimensions.',
    ],
    faqs: [
      {
        question: 'Does resizing an image reduce its quality?',
        answer:
          'Downscaling an image removes excess pixels cleanly and usually makes files sharper for web layouts. Enlarging a small image far beyond its original resolution may appear softer.',
      },
      {
        question: 'Can I unlock the aspect ratio for custom dimensions?',
        answer:
          'Yes. Toggle Lock Aspect Ratio off if you intentionally need an exact width and height regardless of original proportions.',
      },
      {
        question: 'Which formats can I resize?',
        answer:
          'You can upload JPG, PNG, WebP, GIF, and SVG files supported by your browser and export the resized file as PNG, JPG, or WebP.',
      },
    ],
    relatedSlugs: ['image-compressor', 'image-format-converter', 'qr-code-generator'],
  },
  {
    slug: 'image-format-converter',
    name: 'Image Format Converter',
    category: 'image',
    categoryLabel: 'Image Tools',
    categoryPath: '/image-tools',
    shortDescription:
      'Convert images seamlessly between JPG, PNG, and WebP formats with transparency handling and quality control.',
    seoTitle: 'Image Format Converter – Convert to JPG, PNG & WebP | SwiftKnot',
    seoDescription:
      'Convert images between JPG, PNG, and WebP formats locally in your browser. Handle transparent backgrounds cleanly and download instantly.',
    recent: true,
    keywords: ['convert png to jpg', 'webp to png', 'image converter', 'jpg to webp'],
    steps: [
      'Upload any browser-supported image such as PNG, JPG, WebP, GIF, or SVG.',
      'Select your desired target format: JPG, PNG, or WebP.',
      'Adjust quality if exporting to JPG or WebP, and choose background fill color for transparent images converted to JPG.',
      'Preview the result and download your converted image immediately.',
    ],
    benefits: [
      {
        title: 'Clean Transparency Fill for JPG',
        detail:
          'Automatically fills transparent areas with white (or your chosen matte color) instead of turning them black when exporting to JPG.',
      },
      {
        title: 'Modern WebP Support',
        detail:
          'Upgrade legacy JPG and PNG assets to WebP for substantially lighter web pages.',
      },
      {
        title: 'Zero Upload Wait Times',
        detail:
          'Conversion happens instantaneously in memory without uploading large source files.',
      },
    ],
    useCases: [
      'Converting WebP downloads into standard PNG or JPG files for desktop editors.',
      'Turning transparent logos into JPGs with a crisp white background for forms.',
      'Batch-preparing web assets into WebP to improve website loading performance.',
    ],
    faqs: [
      {
        question: 'Why does converting PNG to JPG require a background color?',
        answer:
          'JPG files do not support an alpha transparency channel. Picking a background color ensures transparent regions render cleanly as white or your chosen shade.',
      },
      {
        question: 'Is WebP supported by modern browsers?',
        answer:
          'Yes. All modern versions of Chrome, Safari, Firefox, and Edge support WebP natively.',
      },
      {
        question: 'Does conversion keep the original pixel dimensions?',
        answer:
          'Yes, SwiftKnot preserves the exact width and height of your source image while changing only the file encoding.',
      },
    ],
    relatedSlugs: ['image-compressor', 'image-resizer', 'base64-encoder-decoder'],
  },
  {
    slug: 'word-counter',
    name: 'Word Counter',
    category: 'text',
    categoryLabel: 'Text Tools',
    categoryPath: '/text-tools',
    shortDescription:
      'Measure words, characters, sentences, paragraphs, and estimated reading time instantaneously as you type.',
    seoTitle: 'Word Counter – Live Words, Characters & Reading Time | SwiftKnot',
    seoDescription:
      'Count words, characters with and without spaces, sentences, paragraphs, and estimated reading time in real time with SwiftKnot’s free Word Counter.',
    popular: true,
    keywords: ['word counter', 'character count', 'reading time calculator', 'sentence counter'],
    steps: [
      'Paste or type your essay, article, social post, or script into the editor.',
      'Read live updates for words, characters, sentences, paragraphs, and reading time.',
      'Inspect the top frequent keywords table to spot accidental repetition.',
      'Copy your edited text or clear the box to start a fresh draft.',
    ],
    benefits: [
      {
        title: 'Real-Time Precision',
        detail:
          'Metrics recalculate on every keystroke with zero lag, even for multi-thousand-word documents.',
      },
      {
        title: 'Reading & Speaking Estimates',
        detail:
          'Plan speeches, videos, and blog posts using standard 200 WPM reading and 130 WPM speaking benchmarks.',
      },
      {
        title: 'Privacy for Unpublished Drafts',
        detail:
          'Manuscripts, client copy, and academic papers remain strictly inside your browser tab.',
      },
    ],
    useCases: [
      'Checking college essay word limits and scholarship response lengths.',
      'Writing meta descriptions (120–160 chars) and SEO titles (30–60 chars).',
      'Timing podcast intros, webinar scripts, and conference presentations.',
    ],
    faqs: [
      {
        question: 'How is reading time calculated?',
        answer:
          'SwiftKnot divides total word count by an average adult reading speed of 200 words per minute and formats the result in minutes and seconds.',
      },
      {
        question: 'Does the character count include spaces?',
        answer:
          'Both totals are displayed side by side: total characters including spaces and characters excluding whitespace.',
      },
      {
        question: 'Is there a maximum word limit?',
        answer:
          'No hard limit is imposed. Modern browsers easily handle tens of thousands of words locally.',
      },
    ],
    relatedSlugs: ['case-converter', 'text-reverser', 'json-formatter'],
  },
  {
    slug: 'case-converter',
    name: 'Case Converter',
    category: 'text',
    categoryLabel: 'Text Tools',
    categoryPath: '/text-tools',
    shortDescription:
      'Transform text between UPPERCASE, lowercase, Title Case, Sentence case, and clean formatting in one click.',
    seoTitle: 'Case Converter – Uppercase, Lowercase & Title Case | SwiftKnot',
    seoDescription:
      'Convert text between UPPERCASE, lowercase, Title Case, and Sentence case instantly. Copy or download cleaned text free on SwiftKnot.',
    popular: true,
    keywords: ['case converter', 'uppercase to lowercase', 'title case generator', 'sentence case'],
    steps: [
      'Paste or type the text you want to reformat into the text area.',
      'Click UPPERCASE, lowercase, Title Case, or Sentence case to transform the text immediately.',
      'Optionally use Clean Extra Spaces to normalize messy line breaks or spacing.',
      'Copy the converted text to your clipboard or download it as a plain text file.',
    ],
    benefits: [
      {
        title: 'Smart Title & Sentence Rules',
        detail:
          'Sentence case capitalizes after periods, question marks, and exclamation points; Title Case respects common minor words.',
      },
      {
        title: 'One-Click Clipboard Copy',
        detail:
          'Paste accidentally locked Caps-Lock paragraphs, fix them in one click, and copy them right back.',
      },
      {
        title: 'Zero Formatting Baggage',
        detail:
          'Produces clean plain text ready for email clients, CMS editors, and spreadsheets.',
      },
    ],
    useCases: [
      'Fixing emails or notes typed accidentally with Caps Lock enabled.',
      'Formatting blog headlines and YouTube video titles into consistent Title Case.',
      'Standardizing imported spreadsheet names or product titles.',
    ],
    faqs: [
      {
        question: 'What is the difference between Title Case and Capitalized Words?',
        answer:
          'Title Case keeps short prepositions and articles (like "and", "of", "the", "in") lowercase unless they begin or end the title, while Capitalize Each Word capitalizes every word.',
      },
      {
        question: 'Does Case Converter alter numbers or punctuation?',
        answer:
          'No. Numbers, symbols, and punctuation stay completely intact while only alphabetical letter casing changes.',
      },
      {
        question: 'Can I undo or revert my conversion?',
        answer:
          'Yes, keep your original text or use the Restore Original button whenever you want to compare or revert.',
      },
    ],
    relatedSlugs: ['word-counter', 'text-reverser', 'base64-encoder-decoder'],
  },
  {
    slug: 'text-reverser',
    name: 'Text Reverser',
    category: 'text',
    categoryLabel: 'Text Tools',
    categoryPath: '/text-tools',
    shortDescription:
      'Reverse entire text strings, flip word order, reverse individual words, or invert line sequences instantly.',
    seoTitle: 'Text Reverser – Reverse Text, Words & Lines Online | SwiftKnot',
    seoDescription:
      'Reverse characters, flip word order, or invert multi-line lists online in one click. Free browser-based Text Reverser by SwiftKnot.',
    recent: true,
    keywords: ['text reverser', 'reverse words', 'reverse lines', 'backwards text'],
    steps: [
      'Enter or paste any sentence, paragraph, or multi-line list into the input field.',
      'Select a reversal mode: Reverse Text, Reverse Words, Reverse Each Word, or Reverse Lines.',
      'Inspect the live transformed output on the right.',
      'Click Copy Output or Swap Input/Output to continue working.',
    ],
    benefits: [
      {
        title: 'Four Dedicated Modes',
        detail:
          'Handles character-level mirroring, word-order flipping, per-word reversal, and line-order sorting.',
      },
      {
        title: 'Unicode & Emoji Safe',
        detail:
          'Uses Unicode code-point iteration so accented characters and emojis reverse cleanly without garbled glyphs.',
      },
      {
        title: 'Instant List Inversion',
        detail:
          'Flip chronological logs, ranked lists, or CSV rows bottom-to-top in one step.',
      },
    ],
    useCases: [
      'Flipping chronological chat exports or event logs into newest-first order.',
      'Testing palindrome strings and symmetrical identifiers in software projects.',
      'Reversing "First Last" name lists or word sequences quickly.',
    ],
    faqs: [
      {
        question: 'What is the difference between Reverse Words and Reverse Text?',
        answer:
          'Reverse Text mirrors every character from end to start ("hello world" becomes "dlrow olleh"), whereas Reverse Words flips word order while keeping each word readable ("world hello").',
      },
      {
        question: 'How does Reverse Lines work?',
        answer:
          'Reverse Lines keeps every line’s text untouched and reverses only the vertical order from bottom line to top line.',
      },
      {
        question: 'Does it work with emojis and international scripts?',
        answer:
          'Yes. Array-based Unicode splitting preserves surrogate pairs and non-Latin characters cleanly.',
      },
    ],
    relatedSlugs: ['case-converter', 'word-counter', 'base64-encoder-decoder'],
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    category: 'text',
    categoryLabel: 'Text Tools',
    categoryPath: '/text-tools',
    shortDescription:
      'Format, minify, and validate JSON data with clear syntax error reporting and customizable indentation.',
    seoTitle: 'JSON Formatter & Validator – Beautify & Minify JSON | SwiftKnot',
    seoDescription:
      'Format, indent, minify, and validate JSON online with detailed error diagnostics. Fast, private client-side JSON Formatter on SwiftKnot.',
    popular: true,
    keywords: ['json formatter', 'json validator', 'minify json', 'beautify json'],
    steps: [
      'Paste raw, minified, or broken JSON into the input editor.',
      'Choose Format (2 spaces, 4 spaces, or tabs) or Minify to compact whitespace.',
      'If syntax errors exist, inspect the highlighted error message showing the exact line and issue.',
      'Copy the validated output or download it as a .json file.',
    ],
    benefits: [
      {
        title: 'Actionable Syntax Diagnostics',
        detail:
          'Catches trailing commas, unquoted keys, and mismatched brackets with readable line-number clues.',
      },
      {
        title: 'Safe for API Keys & Payloads',
        detail:
          'Because parsing happens locally via native JSON.parse, sensitive API responses never hit an external server.',
      },
      {
        title: 'Payload Size Metrics',
        detail:
          'Tracks input vs. formatted/minified byte sizes and top-level key or array item counts.',
      },
    ],
    useCases: [
      'Inspecting compacted REST or GraphQL API responses during debugging.',
      'Validating configuration files like package.json or tsconfig snippets before committing.',
      'Minifying JSON fixtures to reduce payload size before embedding.',
    ],
    faqs: [
      {
        question: 'Is my JSON payload logged or stored anywhere?',
        answer:
          'No. Everything runs inside your browser tab using JavaScript’s built-in parser. Nothing is sent over the internet.',
      },
      {
        question: 'Why does JSON reject trailing commas or single quotes?',
        answer:
          'The official JSON specification (RFC 8259) strictly requires double quotes around strings and property names, with no trailing commas.',
      },
      {
        question: 'Can I minify formatted JSON back onto a single line?',
        answer:
          'Yes. Click Minify to strip all unnecessary whitespace and line breaks while keeping valid structure.',
      },
    ],
    relatedSlugs: ['base64-encoder-decoder', 'word-counter', 'color-picker'],
  },
  {
    slug: 'base64-encoder-decoder',
    name: 'Base64 Encoder & Decoder',
    category: 'text',
    categoryLabel: 'Text Tools',
    categoryPath: '/text-tools',
    shortDescription:
      'Encode UTF-8 text to Base64 or decode and validate Base64 strings safely inside your browser.',
    seoTitle: 'Base64 Encoder & Decoder – UTF-8 Safe Online Tool | SwiftKnot',
    seoDescription:
      'Encode plain text to Base64 or decode Base64 strings with UTF-8 support and input validation. Free, private browser tool on SwiftKnot.',
    recent: true,
    keywords: ['base64 encode', 'base64 decode', 'utf8 base64', 'base64 validator'],
    steps: [
      'Choose Encode to Base64 or Decode from Base64 mode.',
      'Paste your plain text or Base64 string into the input box.',
      'Toggle URL-Safe mode if you need "-" and "_" instead of "+" and "/".',
      'Copy the validated result or swap output back into the input field.',
    ],
    benefits: [
      {
        title: 'Full UTF-8 Character Support',
        detail:
          'Uses TextEncoder and TextDecoder so accented characters, CJK text, and emojis encode and decode accurately.',
      },
      {
        title: 'Strict Input Validation',
        detail:
          'Detects invalid Base64 characters, malformed padding, or corrupted UTF-8 byte sequences with clear feedback.',
      },
      {
        title: 'URL-Safe Variant Toggle',
        detail:
          'Supports standard RFC 4648 Base64 as well as URL/filename-safe Base64url formatting.',
      },
    ],
    useCases: [
      'Inspecting encoded configuration strings, JWT payloads, or webhook tokens locally.',
      'Preparing Authorization Basic header strings during API testing.',
      'Safely transmitting multi-line text snippets inside JSON or environment variables.',
    ],
    faqs: [
      {
        question: 'Is Base64 a form of encryption?',
        answer:
          'No. Base64 is a reversible text encoding scheme used to represent binary or special characters safely, not a security encryption method.',
      },
      {
        question: 'Why do some Base64 strings end with "=" or "=="?',
        answer:
          'Equals signs are padding characters added so the total Base64 string length is a multiple of 4.',
      },
      {
        question: 'How does UTF-8 encoding prevent errors?',
        answer:
          'Standard browser btoa() fails on non-Latin characters. SwiftKnot encodes text to UTF-8 bytes first so international text works reliably.',
      },
    ],
    relatedSlugs: ['json-formatter', 'password-generator', 'case-converter'],
  },
  {
    slug: 'age-calculator',
    name: 'Age Calculator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    categoryPath: '/calculators',
    shortDescription:
      'Calculate exact age in years, months, and days, total days lived, and countdown to your next birthday.',
    seoTitle: 'Age Calculator – Exact Years, Months & Days | SwiftKnot',
    seoDescription:
      'Calculate your exact age in years, months, and days from your date of birth. View total weeks lived and next birthday countdown on SwiftKnot.',
    popular: true,
    keywords: ['age calculator', 'date of birth calculator', 'exact age in days', 'birthday countdown'],
    steps: [
      'Select your Date of Birth using the date picker.',
      'Optionally adjust the "Calculate Age As Of" date (defaults to today).',
      'View your exact age broken down into years, months, and remaining days.',
      'Check total months, weeks, days lived, and days left until your next birthday.',
    ],
    benefits: [
      {
        title: 'Calendar-Accurate Month Lengths',
        detail:
          'Accounts properly for 28-, 29-, 30-, and 31-day months and leap years instead of dividing by 365.25.',
      },
      {
        title: 'Future or Historical Dates',
        detail:
          'Set any custom target date to check age on an upcoming milestone, enrollment cutoff, or past event.',
      },
      {
        title: 'Weekday & Milestone Insights',
        detail:
          'Reveals the exact day of the week you were born and your upcoming birthday date.',
      },
    ],
    useCases: [
      'Checking exact age eligibility for school admission, sports leagues, or retirement plans.',
      'Calculating infant or toddler age accurately in months and days.',
      'Finding out how many days remain until a milestone birthday.',
    ],
    faqs: [
      {
        question: 'How does the calculator handle leap-year birthdays (February 29)?',
        answer:
          'It uses standard calendar date arithmetic, matching exact month boundaries and accurately counting leap days in total days lived.',
      },
      {
        question: 'Can I calculate age between two past dates?',
        answer:
          'Yes. Simply change the "Calculate Age As Of" field to any earlier or future date after the birth date.',
      },
      {
        question: 'Is my birth date saved or tracked?',
        answer:
          'No. Date inputs stay strictly in your browser memory for the calculation and disappear when you close the tab.',
      },
    ],
    relatedSlugs: ['percentage-calculator', 'bmi-calculator', 'unit-converter'],
  },
  {
    slug: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    categoryPath: '/calculators',
    shortDescription:
      'Solve percentage of a number, ratio percentages, and percentage increase or decrease with step-by-step formulas.',
    seoTitle: 'Percentage Calculator – Increase, Decrease & Ratios | SwiftKnot',
    seoDescription:
      'Calculate percentages, percentage increase or decrease, and what percent one number is of another with clear formulas on SwiftKnot.',
    popular: true,
    keywords: ['percentage calculator', 'percent increase', 'percent decrease', 'calculate percentage'],
    steps: [
      'Pick the calculation mode you need: Percentage of a Number, What Percent X is of Y, or Percentage Change.',
      'Enter your starting numbers into the labeled input fields.',
      'Read the live calculated answer along with the exact mathematical formula used.',
      'Copy any result with one click for invoices, reports, or homework.',
    ],
    benefits: [
      {
        title: 'Three Calculators in One View',
        detail:
          'Handle discounts, tax rates, score ratios, and growth rates without switching pages.',
      },
      {
        title: 'Transparent Formula Breakdown',
        detail:
          'Displays the step-by-step arithmetic underneath each result so you can verify the math easily.',
      },
      {
        title: 'Graceful Zero & Negative Checks',
        detail:
          'Explains division-by-zero cases clearly instead of showing confusing NaN errors.',
      },
    ],
    useCases: [
      'Calculating retail discounts, sales tax, and restaurant tips quickly.',
      'Measuring month-over-month revenue growth or expense reductions.',
      'Converting raw test scores into percentage grades.',
    ],
    faqs: [
      {
        question: 'How is percentage increase or decrease calculated?',
        answer:
          'It subtracts the original value from the new value, divides that difference by the absolute original value, and multiplies by 100.',
      },
      {
        question: 'Can I enter decimal values like 7.5% or 19.99?',
        answer:
          'Yes. All inputs accept decimal numbers and format outputs cleanly with tabular numerals.',
      },
      {
        question: 'What happens if the original value is 0 in Percentage Change?',
        answer:
          'Percentage change from zero is mathematically undefined because you cannot divide by zero. The tool displays a clear notice when the starting value is zero.',
      },
    ],
    relatedSlugs: ['unit-converter', 'bmi-calculator', 'age-calculator'],
  },
  {
    slug: 'bmi-calculator',
    name: 'BMI Calculator',
    category: 'calculator',
    categoryLabel: 'Calculators',
    categoryPath: '/calculators',
    shortDescription:
      'Estimate Body Mass Index in Metric or Imperial units with standard weight-category context and healthy range reference.',
    seoTitle: 'BMI Calculator – Metric & Imperial Body Mass Index | SwiftKnot',
    seoDescription:
      'Calculate your BMI using Metric (cm, kg) or Imperial (ft/in, lbs) units. View standard BMI categories and educational context free on SwiftKnot.',
    recent: true,
    keywords: ['bmi calculator', 'body mass index', 'metric imperial bmi', 'bmi categories'],
    steps: [
      'Select Metric (centimeters and kilograms) or Imperial (feet, inches, and pounds).',
      'Enter your height and weight values.',
      'Review your calculated BMI score and where it sits across the four standard adult categories.',
      'Check the reference weight range corresponding to a 18.5–24.9 BMI for your height.',
    ],
    benefits: [
      {
        title: 'Seamless Metric & Imperial Switching',
        detail:
          'Enter measurements in the system you know without manually converting inches or kilograms.',
      },
      {
        title: 'Clear Category Context',
        detail:
          'Pairs numeric BMI values with explicit text labels and standard adult reference thresholds.',
      },
      {
        title: 'Educational & Non-Diagnostic',
        detail:
          'Clearly explains what BMI measures—and its limitations regarding muscle mass, age, and body composition.',
      },
    ],
    useCases: [
      'Getting a quick general screening estimate from height and weight.',
      'Comparing metric and imperial height/weight equivalents.',
      'Understanding how standard World Health Organization adult BMI thresholds are defined.',
    ],
    faqs: [
      {
        question: 'Is BMI a medical diagnosis?',
        answer:
          'No. Body Mass Index is a simple mathematical ratio of weight to height squared. It does not measure body fat directly, distinguish muscle from fat, or replace an evaluation by a qualified healthcare professional.',
      },
      {
        question: 'What are the standard adult BMI categories?',
        answer:
          'For most adults, standard screening ranges are: Underweight (below 18.5), Normal weight (18.5–24.9), Overweight (25.0–29.9), and Obesity (30.0 or higher).',
      },
      {
        question: 'Why might BMI be inaccurate for athletes or older adults?',
        answer:
          'Because muscle tissue is denser than fat, muscular athletes may have an elevated BMI despite low body fat, while older adults may carry higher body fat at a lower BMI.',
      },
    ],
    relatedSlugs: ['unit-converter', 'age-calculator', 'percentage-calculator'],
  },
  {
    slug: 'unit-converter',
    name: 'Unit Converter',
    category: 'calculator',
    categoryLabel: 'Calculators',
    categoryPath: '/calculators',
    shortDescription:
      'Convert Length, Weight, Temperature, and Volume measurements accurately with instant unit swapping.',
    seoTitle: 'Unit Converter – Length, Weight, Temperature & Volume | SwiftKnot',
    seoDescription:
      'Convert between metric and imperial units for length, weight, temperature, and volume accurately in your browser with SwiftKnot.',
    popular: true,
    keywords: ['unit converter', 'metric to imperial', 'kg to lbs', 'celsius to fahrenheit'],
    steps: [
      'Choose a measurement category: Length, Weight, Temperature, or Volume.',
      'Enter a numeric value and select your source unit.',
      'Pick the target unit or click Swap to reverse the direction instantly.',
      'Copy the converted value or review the live conversion reference table below.',
    ],
    benefits: [
      {
        title: 'Four Essential Measurement Systems',
        detail:
          'Covers millimeters to miles, milligrams to tons, Celsius/Fahrenheit/Kelvin, and milliliters to gallons.',
      },
      {
        title: 'Bidirectional & Instant',
        detail:
          'Updates immediately as you type or switch units, with a quick all-units comparison list.',
      },
      {
        title: 'High-Precision Factors',
        detail:
          'Uses exact international conversion constants (such as 1 inch = 2.54 cm and 1 lb = 0.45359237 kg).',
      },
    ],
    useCases: [
      'Adapting international cooking recipes between cups, milliliters, grams, and ounces.',
      'Converting travel distances, luggage weights, and weather forecasts abroad.',
      'Checking engineering or academic measurements across metric and imperial standards.',
    ],
    faqs: [
      {
        question: 'Are US gallons or Imperial gallons used for Volume?',
        answer:
          'SwiftKnot uses standard US liquid volume units (US gallon, quart, pint, cup, fluid ounce) alongside metric liters and milliliters, and clearly labels them.',
      },
      {
        question: 'How does temperature conversion handle negative values?',
        answer:
          'Temperature inputs accept negative values down to absolute zero (-273.15 °C / -459.67 °F / 0 K).',
      },
      {
        question: 'Can I view one value converted into all units at once?',
        answer:
          'Yes. Below the converter, a live reference table shows your input value expressed in every unit in the active category.',
      },
    ],
    relatedSlugs: ['percentage-calculator', 'bmi-calculator', 'age-calculator'],
  },
  {
    slug: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'utility',
    categoryLabel: 'Utility Tools',
    categoryPath: '/all-tools?category=utility',
    shortDescription:
      'Generate crisp, customizable QR codes from any URL or text and download high-resolution PNG files.',
    seoTitle: 'QR Code Generator – Custom Colors & Free PNG Download | SwiftKnot',
    seoDescription:
      'Create custom QR codes for URLs, Wi-Fi notes, and text in your browser. Customize foreground/background colors and download high-res PNGs free.',
    popular: true,
    keywords: ['qr code generator', 'create qr code', 'download qr png', 'custom qr code'],
    steps: [
      'Type or paste any website URL, plain text, email, or phone string.',
      'Customize foreground and background colors while maintaining strong contrast for reliable scanning.',
      'Choose your preferred output resolution (256px, 512px, or 1024px) and error correction level.',
      'Click Download PNG to save a crisp, watermark-free QR code.',
    ],
    benefits: [
      {
        title: 'Static, Never-Expiring Codes',
        detail:
          'Your URL or text is encoded directly into the QR matrix—no tracking redirects or subscription expiration.',
      },
      {
        title: 'High-Resolution PNG Export',
        detail:
          'Export up to 1024×1024 pixels so printed flyers, business cards, and menus stay razor-sharp.',
      },
      {
        title: 'Scan Contrast Guardrail',
        detail:
          'Displays a subtle contrast hint if foreground and background colors are too close for phone cameras.',
      },
    ],
    useCases: [
      'Linking printed restaurant menus, posters, or product packaging to a webpage.',
      'Sharing event registration links or portfolio websites on business cards.',
      'Opening desktop URLs quickly on a mobile phone camera.',
    ],
    faqs: [
      {
        question: 'Do QR codes created here ever expire?',
        answer:
          'No. SwiftKnot generates direct static QR codes that contain your exact URL or text inside the pattern itself, so they work permanently.',
      },
      {
        question: 'What error correction level should I choose?',
        answer:
          'Medium (M, 15%) works well for most digital and clean print uses. Choose Quartile (Q) or High (H) if the code might get scuffed on outdoor stickers or packaging.',
      },
      {
        question: 'Why should foreground color be darker than background color?',
        answer:
          'QR scanners look for dark modules on a light background. Keeping high contrast guarantees fast scanning across iOS and Android cameras.',
      },
    ],
    relatedSlugs: ['color-picker', 'image-resizer', 'password-generator'],
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    category: 'utility',
    categoryLabel: 'Utility Tools',
    categoryPath: '/all-tools?category=utility',
    shortDescription:
      'Create strong, unpredictable passwords locally using your browser’s cryptographic random generator.',
    seoTitle: 'Password Generator – Cryptographically Secure & Private | SwiftKnot',
    seoDescription:
      'Generate strong random passwords locally in your browser using Web Crypto API. Customize length, symbols, numbers, and copy with zero server tracking.',
    popular: true,
    keywords: ['password generator', 'strong password', 'random password', 'secure password tool'],
    steps: [
      'Set your desired password length between 6 and 64 characters.',
      'Select character sets: Uppercase, Lowercase, Numbers, and Symbols.',
      'Optionally exclude ambiguous look-alike characters such as 0, O, l, 1, and I.',
      'Click Generate New Password and copy it directly to your password manager.',
    ],
    benefits: [
      {
        title: 'Hardware-Backed Web Crypto API',
        detail:
          'Uses window.crypto.getRandomValues() instead of predictable Math.random() for genuine cryptographic randomness.',
      },
      {
        title: 'Never Transmitted Over Network',
        detail:
          'Passwords are generated purely in browser memory and never sent to any server or database.',
      },
      {
        title: 'Entropy & Strength Feedback',
        detail:
          'Calculates exact bit entropy so you can see how length and character diversity strengthen protection.',
      },
    ],
    useCases: [
      'Creating unique 16+ character credentials for banking, email, and cloud accounts.',
      'Generating high-entropy API secrets or staging passphrases.',
      'Replacing reused or easy-to-guess passwords during a security audit.',
    ],
    faqs: [
      {
        question: 'How does SwiftKnot ensure generated passwords are safe?',
        answer:
          'SwiftKnot uses the browser’s built-in crypto.getRandomValues() cryptographic random number generator with rejection sampling to avoid modulo bias, and never transmits passwords anywhere.',
      },
      {
        question: 'How long should a strong password be?',
        answer:
          'Security guidelines generally recommend at least 14 to 16 random characters mixing uppercase, lowercase, numbers, and symbols for important accounts.',
      },
      {
        question: 'Should I exclude ambiguous characters?',
        answer:
          'If you need to read or type a password manually across devices, excluding look-alike characters (0/O and 1/l/I) avoids typos while keeping strong randomness.',
      },
    ],
    relatedSlugs: ['base64-encoder-decoder', 'qr-code-generator', 'json-formatter'],
  },
  {
    slug: 'color-picker',
    name: 'Color Picker',
    category: 'utility',
    categoryLabel: 'Utility Tools',
    categoryPath: '/all-tools?category=utility',
    shortDescription:
      'Explore colors visually, inspect exact HEX, RGB, and HSL codes, check text contrast, and copy values.',
    seoTitle: 'Color Picker – HEX, RGB & HSL Converter & Contrast | SwiftKnot',
    seoDescription:
      'Pick colors visually, convert between HEX, RGB, and HSL formats, inspect contrast against white and black text, and copy color codes free.',
    recent: true,
    keywords: ['color picker', 'hex to rgb', 'hsl color converter', 'wcag contrast checker'],
    steps: [
      'Use the interactive color pad, hue/lightness sliders, or native eyedropper picker to choose a shade.',
      'Alternatively type or paste any valid HEX code directly into the HEX input.',
      'View matching HEX, RGB, and HSL notations along with lighter tints and darker shades.',
      'Click Copy next to any color format or inspect WCAG contrast scores on white and dark text.',
    ],
    benefits: [
      {
        title: 'Instant HEX, RGB & HSL Sync',
        detail:
          'Every slider move or typed HEX code updates CSS-ready RGB and HSL strings simultaneously.',
      },
      {
        title: 'Built-In Contrast Readability Check',
        detail:
          'Shows contrast ratios against crisp white (#FFFFFF) and dark slate (#0F172A) so UI buttons stay accessible.',
      },
      {
        title: 'Automatic Tint & Shade Strip',
        detail:
          'Generates a balanced 7-step tonal ramp around your active color for hover states and borders.',
      },
    ],
    useCases: [
      'Matching CSS brand colors across HEX, RGB, and HSL stylesheets.',
      'Verifying whether a button background has 4.5:1+ contrast for white or dark text.',
      'Building cohesive hover and surface shades from one primary brand hue.',
    ],
    faqs: [
      {
        question: 'What is the difference between HEX, RGB, and HSL?',
        answer:
          'HEX and RGB define colors by red, green, and blue light intensity (0–255), whereas HSL represents Hue (0–360°), Saturation (%), and Lightness (%), making tonal adjustments more intuitive.',
      },
      {
        question: 'How do I check if text on my chosen color is accessible?',
        answer:
          'WCAG AA guidelines recommend a contrast ratio of at least 4.5:1 for normal text and 3:1 for large headings. Our live contrast box shows both scores automatically.',
      },
      {
        question: 'Can I paste 3-character shorthand HEX codes like #09F?',
        answer:
          'Yes. SwiftKnot normalizes 3-digit and 6-digit HEX codes cleanly.',
      },
    ],
    relatedSlugs: ['qr-code-generator', 'image-format-converter', 'json-formatter'],
  },
];

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return TOOLS_CATALOG.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategoryId): ToolMeta[] {
  return TOOLS_CATALOG.filter((tool) => tool.category === category);
}

export function getRelatedTools(slugs: string[]): ToolMeta[] {
  return slugs
    .map((slug) => getToolBySlug(slug))
    .filter((tool): tool is ToolMeta => Boolean(tool));
}
