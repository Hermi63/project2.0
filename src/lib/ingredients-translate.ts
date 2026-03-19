// Словарь перевода продуктов русский → английский для Spoonacular API
const TRANSLATE_MAP: Record<string, string> = {
  // Овощи
  "картофель": "potato", "картошка": "potato", "помидоры": "tomatoes", "помидор": "tomato",
  "огурцы": "cucumbers", "огурец": "cucumber", "морковь": "carrot", "морковка": "carrot",
  "лук": "onion", "лук репчатый": "onion", "чеснок": "garlic",
  "перец болгарский": "bell pepper", "перец": "pepper",
  "капуста": "cabbage", "брокколи": "broccoli", "цветная капуста": "cauliflower",
  "кабачки": "zucchini", "кабачок": "zucchini", "баклажаны": "eggplant", "баклажан": "eggplant",
  "свёкла": "beet", "свекла": "beet", "редис": "radish", "редиска": "radish",
  "тыква": "pumpkin", "шпинат": "spinach", "салат": "lettuce",
  "руккола": "arugula", "сельдерей": "celery",
  "петрушка": "parsley", "укроп": "dill", "базилик": "basil", "кинза": "cilantro",
  "зелёный лук": "green onion", "зеленый лук": "green onion",
  "имбирь": "ginger", "кукуруза": "corn", "горошек": "peas",
  "фасоль стручковая": "green beans", "грибы": "mushrooms",
  "шампиньоны": "mushrooms", "вешенки": "oyster mushrooms",
  "белые грибы": "porcini mushrooms", "авокадо": "avocado",
  "оливки": "olives", "маслины": "black olives",
  "перец чили": "chili pepper", "батат": "sweet potato",
  "пекинская капуста": "napa cabbage",

  // Фрукты
  "яблоки": "apples", "яблоко": "apple", "бананы": "bananas", "банан": "banana",
  "апельсины": "oranges", "апельсин": "orange", "лимон": "lemon", "лайм": "lime",
  "груши": "pears", "груша": "pear", "клубника": "strawberry",
  "малина": "raspberry", "черника": "blueberry", "вишня": "cherry",
  "ананас": "pineapple", "манго": "mango", "киви": "kiwi", "гранат": "pomegranate",
  "виноград": "grapes", "арбуз": "watermelon", "дыня": "melon",
  "персики": "peaches", "персик": "peach", "абрикосы": "apricots",
  "изюм": "raisins", "курага": "dried apricots", "чернослив": "prunes", "финики": "dates",

  // Мясо
  "курица": "chicken", "куриная грудка": "chicken breast",
  "куриные бёдра": "chicken thighs", "куриные бедра": "chicken thighs",
  "куриные крылья": "chicken wings", "индейка": "turkey",
  "говядина": "beef", "свинина": "pork", "баранина": "lamb",
  "фарш говяжий": "ground beef", "фарш свиной": "ground pork",
  "фарш куриный": "ground chicken", "фарш": "ground meat",
  "бекон": "bacon", "ветчина": "ham", "колбаса": "sausage", "сосиски": "hot dogs",
  "печень куриная": "chicken liver", "печень говяжья": "beef liver",
  "утка": "duck", "кролик": "rabbit", "телятина": "veal",

  // Рыба и морепродукты
  "лосось": "salmon", "сёмга": "salmon", "семга": "salmon",
  "форель": "trout", "тунец": "tuna", "треска": "cod", "минтай": "pollock",
  "скумбрия": "mackerel", "сельдь": "herring", "креветки": "shrimp",
  "кальмары": "squid", "мидии": "mussels", "крабовые палочки": "crab sticks",
  "горбуша": "pink salmon", "тилапия": "tilapia", "дорадо": "dorado", "сибас": "sea bass",

  // Молочные продукты
  "молоко": "milk", "сливки": "cream", "сметана": "sour cream",
  "кефир": "kefir", "йогурт": "yogurt", "творог": "cottage cheese",
  "масло сливочное": "butter", "масло": "butter",
  "сыр": "cheese", "сыр твёрдый": "hard cheese", "сыр твердый": "hard cheese",
  "моцарелла": "mozzarella", "пармезан": "parmesan",
  "фета": "feta", "брынза": "feta cheese", "плавленый сыр": "processed cheese",
  "сливочный сыр": "cream cheese", "рикотта": "ricotta", "маскарпоне": "mascarpone",
  "сгущёнка": "condensed milk", "сгущенка": "condensed milk", "ряженка": "fermented milk",

  // Яйца
  "яйца": "eggs", "яйцо": "egg", "яйца перепелиные": "quail eggs",

  // Крупы и макароны
  "рис": "rice", "рис басмати": "basmati rice", "гречка": "buckwheat",
  "овсянка": "oatmeal", "пшено": "millet", "перловка": "barley",
  "булгур": "bulgur", "кускус": "couscous", "киноа": "quinoa",
  "чечевица": "lentils", "нут": "chickpeas", "фасоль": "beans", "горох": "peas",
  "макароны": "pasta", "спагетти": "spaghetti", "лапша": "noodles",
  "рисовая лапша": "rice noodles", "манка": "semolina",

  // Хлеб
  "хлеб": "bread", "батон": "baguette", "лаваш": "flatbread", "тортилья": "tortilla",
  "багет": "baguette", "панировочные сухари": "breadcrumbs",

  // Мука
  "мука": "flour", "мука пшеничная": "all-purpose flour",
  "крахмал": "starch", "разрыхлитель": "baking powder",
  "дрожжи": "yeast", "сода": "baking soda", "желатин": "gelatin",

  // Масла и соусы
  "масло растительное": "vegetable oil", "масло оливковое": "olive oil",
  "масло подсолнечное": "sunflower oil", "масло кунжутное": "sesame oil",
  "соевый соус": "soy sauce", "томатная паста": "tomato paste",
  "кетчуп": "ketchup", "майонез": "mayonnaise", "горчица": "mustard",
  "уксус": "vinegar", "бальзамический уксус": "balsamic vinegar",
  "соус терияки": "teriyaki sauce", "песто": "pesto",

  // Специи
  "соль": "salt", "перец чёрный": "black pepper", "перец черный": "black pepper",
  "паприка": "paprika", "куркума": "turmeric", "карри": "curry",
  "кориандр": "coriander", "корица": "cinnamon", "орегано": "oregano",
  "тимьян": "thyme", "розмарин": "rosemary", "лавровый лист": "bay leaf",

  // Орехи
  "грецкие орехи": "walnuts", "миндаль": "almonds", "арахис": "peanuts",
  "кешью": "cashews", "фундук": "hazelnuts", "кедровые орехи": "pine nuts",
  "кокосовая стружка": "shredded coconut", "семечки подсолнечные": "sunflower seeds",
  "семена кунжута": "sesame seeds",

  // Сладкое
  "сахар": "sugar", "мёд": "honey", "мед": "honey",
  "шоколад": "chocolate", "какао": "cocoa", "ваниль": "vanilla",

  // Консервы
  "томаты в собственном соку": "canned tomatoes",
  "консервированная кукуруза": "canned corn",
  "кокосовое молоко": "coconut milk",

  // Жидкости
  "вода": "water", "бульон куриный": "chicken broth", "бульон говяжий": "beef broth",
  "вино белое": "white wine", "вино красное": "red wine",
  "сок лимонный": "lemon juice",
};

// Перевести ингредиент на английский для Spoonacular
export function translateIngredient(ru: string): string {
  const lower = ru.toLowerCase().trim();
  return TRANSLATE_MAP[lower] || lower;
}

// Перевести массив ингредиентов
export function translateIngredients(ingredients: string[]): string[] {
  return ingredients.map(translateIngredient);
}
