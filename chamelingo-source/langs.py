# every language in the app. code: speech code, group, own name; lessons exist where src/<code>.txt does
T='''nl|Dutch|Nederlands|nl-NL|Europe
sv|Swedish|Svenska|sv-SE|Europe
da|Danish|Dansk|da-DK|Europe
no|Norwegian|Norsk|nb-NO|Europe
fi|Finnish|Suomi|fi-FI|Europe
is|Icelandic|Íslenska|is-IS|Europe
et|Estonian|Eesti|et-EE|Europe
lv|Latvian|Latviešu|lv-LV|Europe
lt|Lithuanian|Lietuvių|lt-LT|Europe
pl|Polish|Polski|pl-PL|Europe
cs|Czech|Čeština|cs-CZ|Europe
sk|Slovak|Slovenčina|sk-SK|Europe
sl|Slovenian|Slovenščina|sl-SI|Europe
hr|Croatian|Hrvatski|hr-HR|Europe
hu|Hungarian|Magyar|hu-HU|Europe
ro|Romanian|Română|ro-RO|Europe
bg|Bulgarian|Български|bg-BG|Europe
ru|Russian|Русский|ru-RU|Europe
uk|Ukrainian|Українська|uk-UA|Europe
be|Belarusian|Беларуская|be-BY|Europe
mk|Macedonian|Македонски|mk-MK|Europe
sr|Serbian|Српски|sr-RS|Europe
bs|Bosnian|Bosanski|bs-BA|Europe
sq|Albanian|Shqip|sq-AL|Europe
el|Greek|Ελληνικά|el-GR|Europe
ca|Catalan|Català|ca-ES|Europe
eu|Basque|Euskara|eu-ES|Europe
gl|Galician|Galego|gl-ES|Europe
cy|Welsh|Cymraeg|cy-GB|Europe
ga|Irish|Gaeilge|ga-IE|Europe
mt|Maltese|Malti|mt-MT|Europe
lb|Luxembourgish|Lëtzebuergesch|lb-LU|Europe
eo|Esperanto|Esperanto|eo|Europe
tr|Turkish|Türkçe|tr-TR|Europe
am|Amharic|አማርኛ|am-ET|Africa
ti|Tigrinya|ትግርኛ|ti-ET|Africa
om|Oromo|Afaan Oromoo|om-ET|Africa
sw|Swahili|Kiswahili|sw-KE|Africa
yo|Yoruba|Yorùbá|yo-NG|Africa
ig|Igbo|Igbo|ig-NG|Africa
ha|Hausa|Hausa|ha-NG|Africa
zu|Zulu|isiZulu|zu-ZA|Africa
xh|Xhosa|isiXhosa|xh-ZA|Africa
st|Sesotho|Sesotho|st-ZA|Africa
tn|Tswana|Setswana|tn-ZA|Africa
so|Somali|Soomaali|so-SO|Africa
rw|Kinyarwanda|Ikinyarwanda|rw-RW|Africa
sn|Shona|chiShona|sn-ZW|Africa
ny|Chichewa|Chichewa|ny-MW|Africa
mg|Malagasy|Malagasy|mg-MG|Africa
af|Afrikaans|Afrikaans|af-ZA|Africa
id|Indonesian|Bahasa Indonesia|id-ID|Asia and the Middle East
ms|Malay|Bahasa Melayu|ms-MY|Asia and the Middle East
jv|Javanese|Basa Jawa|jv-ID|Asia and the Middle East
tl|Filipino|Filipino|fil-PH|Asia and the Middle East
vi|Vietnamese|Tiếng Việt|vi-VN|Asia and the Middle East
th|Thai|ไทย|th-TH|Asia and the Middle East
lo|Lao|ລາວ|lo-LA|Asia and the Middle East
km|Khmer|ខ្មែរ|km-KH|Asia and the Middle East
my|Burmese|မြန်မာ|my-MM|Asia and the Middle East
yue|Cantonese|廣東話|zh-HK|Asia and the Middle East
bn|Bengali|বাংলা|bn-BD|Asia and the Middle East
gu|Gujarati|ગુજરાતી|gu-IN|Asia and the Middle East
mr|Marathi|मराठी|mr-IN|Asia and the Middle East
ne|Nepali|नेपाली|ne-NP|Asia and the Middle East
pa|Punjabi|ਪੰਜਾਬੀ|pa-IN|Asia and the Middle East
ta|Tamil|தமிழ்|ta-IN|Asia and the Middle East
te|Telugu|తెలుగు|te-IN|Asia and the Middle East
kn|Kannada|ಕನ್ನಡ|kn-IN|Asia and the Middle East
ml|Malayalam|മലയാളം|ml-IN|Asia and the Middle East
si|Sinhala|සිංහල|si-LK|Asia and the Middle East
ur|Urdu|اردو|ur-PK|Asia and the Middle East
fa|Persian|فارسی|fa-IR|Asia and the Middle East
he|Hebrew|עברית|he-IL|Asia and the Middle East
hy|Armenian|Հայերեն|hy-AM|Asia and the Middle East
ka|Georgian|ქართული|ka-GE|Asia and the Middle East
az|Azerbaijani|Azərbaycanca|az-AZ|Asia and the Middle East
kk|Kazakh|Қазақша|kk-KZ|Asia and the Middle East
uz|Uzbek|Oʻzbekcha|uz-UZ|Asia and the Middle East
tt|Tatar|Татарча|tt-RU|Asia and the Middle East
mn|Mongolian|Монгол|mn-MN|Asia and the Middle East
ht|Haitian Creole|Kreyòl ayisyen|ht-HT|The Americas
jam|Jamaican Patois|Patwa|jam-JM|The Americas
pap|Papiamento|Papiamento|pap-AW|The Americas
acf|Kwéyòl (Saint Lucia, Dominica)|Kwéyòl|acf-LC|The Americas
bjs|Bajan (Barbados)|Bajan|bjs-BB|The Americas
gcl|Grenadian Creole|Grenadian|gcl-GD|The Americas
svc|Vincentian Creole|Vincy|svc-VC|The Americas
ak|Twi (Ghana)|Twi|ak-GH|Africa
nd|Ndebele (Zimbabwe)|isiNdebele|nd-ZW|Africa
gsw|Swiss German|Schwiizerdütsch|gsw-CH|Europe
fj|Fijian|Na Vosa Vakaviti|fj-FJ|Pacific
la|Latin|Latina|la|Old languages
grc|Ancient Greek|Ἑλληνική|grc|Old languages
sa|Sanskrit|संस्कृतम्|sa-IN|Old languages
gez|Ge’ez|ግዕዝ|gez|Old languages'''
NEW=[l.split('|') for l in T.split('\n')]
ALIAS=dict(zh='Mandarin Simplified',am='Ethiopian Ethiopia',ti='Ethiopian Eritrean',om='Ethiopian Oromia',fa='Farsi Iranian',tl='Tagalog Pilipino',my='Myanmar',yue='Hong Kong',sw='Kiswahili Kenya Tanzania',ny='Nyanja Malawi',st='Sotho',tn='Setswana Botswana',cy='Cymraeg Wales',ga='Gaelic Ireland',pt='Brazilian Brazil',es='Latin American Mexico',ht='Haiti',rw='Rwanda',yo='Nigeria',ig='Nigeria',ha='Nigeria',so='Somalia',sn='Zimbabwe Zimbabwean',hi='India',pa='India Pakistan',ak='Ghana Ghanaian Akan Ashanti Asante Fante',jam='Jamaica Caribbean',pap='Aruba Aruban Curaçao Bonaire Papiamentu Caribbean',acf='Saint Lucian St Lucia Dominica Dominican Patwa Creole Caribbean',bjs='Barbados Barbadian Caribbean',gcl='Grenada Caribbean',svc='Saint Vincent Grenadines St Vincent Caribbean',nd='Sindebele Zimbabwean',gsw='Schweizerdeutsch Schwyzerdütsch Alemannic',fj='Fiji',la='Roman',gez='Geez Ethiopic Classical Ethiopian Eritrean',grc='Classical Greek Hellenic',sa='Classical Indian',af='South African',zu='Ubuntu South African isiZulu',qu='Peru Bolivia Inca',gn='Paraguay',ay='Bolivia',wo='Senegal',km='Cambodian',id='Bahasa',he='Israel',tn2='')
MAN=set('pl cs sk ru uk be bg hr sr bs mk sl gu mr ne pa ur he am ti lt lv pt es ca gl'.split())
GUIDE=set('grc sa gez bg ru uk be mk sr el am ti th lo km my bn gu mr ne pa ta te kn ml si hy ka kk tt mn'.split())
SEG=set('th lo km my yue'.split())
OWN={'zh-TW':'繁體中文','fr-CA':'Français (Canada)','pt-PT':'Português (Portugal)','qu':'Runasimi','gn':"Avañe'ẽ",'ay':'Aymar aru','ku':'Kurdî','ckb':'کوردی','ps':'پښتو','ug':'ئۇيغۇرچە','sd':'سنڌي','yi':'ייִדיש','la':'Latina','mi':'Te Reo Māori','haw':'ʻŌlelo Hawaiʻi','gd':'Gàidhlig','fy':'Frysk','su':'Basa Sunda','ceb':'Binisaya','ky':'Кыргызча','tg':'Тоҷикӣ','tk':'Türkmençe','ak':'Twi','ee':'Eʋegbe','lg':'Luganda','wo':'Wolof','ln':'Lingála','as':'অসমীয়া','or':'ଓଡ଼ିଆ','sa':'संस्कृतम्','bo':'བོད་སྐད་','sm':'Gagana Samoa','to':'Lea faka-Tonga','fj':'Na Vosa Vakaviti','oc':'Occitan','br':'Brezhoneg','co':'Corsu','jam':'Patwa','kri':'Krio','bho':'भोजपुरी','mai':'मैथिली','fa-AF':'دری','dv':'ދިވެހި','dz':'རྫོང་ཁ','nso':'Sepedi','ts':'Xitsonga','ve':'Tshivenḓa','ss':'siSwati','nr':'isiNdebele'}
