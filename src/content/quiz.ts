/**
 * Star Quiz questions. Each line is: question, right answer, two others, and why.
 * The game mixes the order. Maths questions are made up fresh in src/lib/play/quiz.ts.
 */
export type Row = readonly [question: string, right: string, other: string, another: string, why: string];
export type Age = "younger" | "older";
export type TopicId = "maths" | "science" | "words" | "nigeria" | "space";

export const ages: { id: Age; name: string }[] = [
  { id: "younger", name: "Primary 1 to 3" },
  { id: "older", name: "Primary 4 to 6" },
];

export const topics: { id: TopicId; name: string }[] = [
  { id: "maths", name: "Maths" },
  { id: "science", name: "Science" },
  { id: "words", name: "Words" },
  { id: "nigeria", name: "Nigeria" },
  { id: "space", name: "Space" },
];

export const bank: Record<Exclude<TopicId, "maths">, Record<Age, readonly Row[]>> = {
  science: {
    younger: [
      ["What do plants drink with their roots?", "Water", "Milk", "Juice", "Roots take in water from the soil."],
      ["Which part of your body do you smell with?", "Nose", "Ear", "Knee", "Your nose picks up smells in the air."],
      ["What is ice made of?", "Frozen water", "Glass", "Sugar", "Water turns to ice when it gets very cold."],
      ["Which animal lays eggs?", "Hen", "Goat", "Dog", "Hens lay eggs. Goats and dogs give birth to live babies."],
      ["How many legs does an insect have?", "6", "4", "8", "All insects have six legs. Spiders have eight, so they are not insects."],
      ["What do bees make?", "Honey", "Butter", "Salt", "Bees make honey from the nectar in flowers."],
      ["Which one is a living thing?", "A tree", "A stone", "A spoon", "Trees grow and need food and water, so they are alive."],
      ["What does a caterpillar turn into?", "A butterfly", "A bird", "A snail", "It changes inside a hard case, then comes out with wings."],
      ["Which one can a magnet pull?", "An iron nail", "A leaf", "A rubber", "Magnets pull iron and steel."],
      ["What do we call a baby goat?", "Kid", "Calf", "Puppy", "A baby goat is a kid. A calf is a baby cow."],
      ["Which sense do you use to hear a drum?", "Hearing", "Taste", "Sight", "Sound travels through the air to your ears."],
      ["What keeps your teeth healthy?", "Brushing them", "Eating sweets", "Biting stones", "Brushing cleans away the food that harms teeth."],
    ],
    older: [
      ["What do plants use to make their food?", "Sunlight", "Moonlight", "Sound", "Leaves use sunlight, water and air to make food. This is photosynthesis."],
      ["Which organ pumps blood around your body?", "Heart", "Lungs", "Stomach", "Your heart beats all day and night to push blood around."],
      ["What is it called when water turns into vapour?", "Evaporation", "Freezing", "Melting", "The sun’s heat evaporates water from puddles and the sea."],
      ["What gas do we need to breathe in to live?", "Oxygen", "Helium", "Carbon dioxide", "Our lungs take oxygen from the air."],
      ["Which force pulls things down to the ground?", "Gravity", "Friction", "Magnetism", "Gravity is why a ball falls when you let go."],
      ["Which of these is a mammal?", "Bat", "Eagle", "Crocodile", "Bats have fur and feed their babies milk."],
      ["At what temperature does water boil at sea level?", "100 °C", "50 °C", "10 °C", "Water boils at 100 degrees Celsius and freezes at 0."],
      ["What do we call an animal that eats only plants?", "Herbivore", "Carnivore", "Omnivore", "Goats are herbivores. Lions are carnivores."],
      ["Which of these lets electricity pass through easily?", "Copper", "Wood", "Plastic", "Copper is a good conductor, so wires are made of it."],
      ["Which part of a plant makes seeds?", "Flower", "Root", "Stem", "Flowers are pollinated and then make seeds."],
      ["What do your lungs help you do?", "Breathe", "Digest food", "Hear", "Your lungs fill with air each time you breathe in."],
      ["Which travels faster?", "Light", "Sound", "They are the same", "That is why you see lightning before you hear thunder."],
    ],
  },
  words: {
    younger: [
      ["Which word rhymes with cat?", "Hat", "Cup", "Dog", "Cat and hat both end with the same sound."],
      ["Which is a vowel?", "E", "T", "M", "The vowels are A, E, I, O and U."],
      ["What is the opposite of hot?", "Cold", "Warm", "Big", "Opposites are as different as can be."],
      ["Which word is spelled correctly?", "School", "Skool", "Scool", "The “ch” in school sounds like K."],
      ["One mango, two…", "Mangoes", "Mango", "Mangoing", "We add “es” to mango when there is more than one."],
      ["Which word is a colour?", "Yellow", "Jump", "Table", "Yellow is the colour of a ripe banana."],
      ["What is the opposite of up?", "Down", "Over", "Fast", "What goes up must come down."],
      ["Which word names an animal?", "Zebra", "Bucket", "Happy", "A zebra has black and white stripes."],
      ["Which letter comes after G?", "H", "F", "J", "E, F, G, H…"],
      ["What goes at the end of a question?", "?", ".", ",", "It is called a question mark."],
      ["One child, two…", "Children", "Childs", "Childes", "Some words change in a special way."],
      ["Which word rhymes with moon?", "Spoon", "Star", "Man", "Moon and spoon both end in “oon”."],
    ],
    older: [
      ["Which word is a verb?", "Run", "Table", "Blue", "A verb is a doing word."],
      ["Which word means the same as happy?", "Joyful", "Angry", "Tired", "Words with the same meaning are synonyms."],
      ["Which word is spelled correctly?", "Necessary", "Neccesary", "Necesary", "One C and two S’s: a shirt has one collar and two sleeves."],
      ["Which word is an adjective?", "Brave", "Quickly", "Sing", "An adjective describes a person or thing."],
      ["What is the past tense of go?", "Went", "Goed", "Gone away", "Go is irregular: I go today, I went yesterday."],
      ["What is the opposite of ancient?", "Modern", "Old", "Huge", "Ancient means very old. Modern means new."],
      ["Which sentence is correct?", "She doesn’t like yam.", "She don’t like yam.", "She doesn’t likes yam.", "With she, use “doesn’t” and then the plain verb."],
      ["Which word is a noun?", "Honesty", "Honest", "Honestly", "Honesty names an idea, so it is a noun."],
      ["“As brave as a lion” is an example of a…", "Simile", "Verb", "Question", "A simile compares two things using “as” or “like”."],
      ["What is the plural of leaf?", "Leaves", "Leafs", "Leafes", "The F changes to V, and we add “es”."],
      ["What do we call a person who writes books?", "Author", "Pilot", "Tailor", "An author writes. A tailor sews."],
      ["Which one shows that the bag belongs to Ada?", "Ada’s bag", "Adas bag", "Adas’ bag", "One owner: add an apostrophe, then S."],
    ],
  },
  nigeria: {
    younger: [
      ["What colours are on the Nigerian flag?", "Green and white", "Red and blue", "Yellow and black", "Green stands for our land and white for peace."],
      ["What is the capital of Nigeria?", "Abuja", "Lagos", "Kano", "Abuja became the capital in 1991."],
      ["What do we call Nigeria’s money?", "Naira", "Dollar", "Cedi", "One naira is made of 100 kobo."],
      ["Which rice dish is red and cooked with tomatoes?", "Jollof rice", "Coconut rice", "White rice", "Tomatoes and peppers give jollof its colour."],
      ["Which bird is on Nigeria’s coat of arms?", "Eagle", "Parrot", "Hen", "The red eagle stands for strength."],
      ["Which city is beside the sea?", "Lagos", "Abuja", "Kano", "Lagos is on the Atlantic coast."],
      ["When is Children’s Day in Nigeria?", "27 May", "1 October", "25 December", "Schools across Nigeria celebrate on 27 May."],
      ["What is Nigeria’s men’s football team called?", "Super Eagles", "Black Stars", "Lions", "The women’s team is the Super Falcons."],
      ["Which of these is made from beans?", "Akara", "Eba", "Chin chin", "Akara is ground beans, fried in balls."],
      ["Which continent is Nigeria in?", "Africa", "Asia", "Europe", "Nigeria is in West Africa."],
      ["Pounded yam is made from…", "Yam", "Rice", "Maize", "The yam is boiled, then pounded until smooth."],
      ["What animals stand beside the shield on Nigeria’s coat of arms?", "Two white horses", "Two lions", "Two goats", "The horses stand for dignity."],
    ],
    older: [
      ["In which year did Nigeria become independent?", "1960", "1914", "1999", "Nigeria became independent on 1 October 1960."],
      ["How many states does Nigeria have?", "36", "30", "42", "There are 36 states and the Federal Capital Territory."],
      ["Which two great rivers meet at Lokoja?", "Niger and Benue", "Ogun and Osun", "Nile and Congo", "They make the Y shape on our coat of arms."],
      ["Who wrote “Things Fall Apart”?", "Chinua Achebe", "Wole Soyinka", "Fela Kuti", "Achebe’s novel came out in 1958."],
      ["Which Nigerian won the Nobel Prize in Literature in 1986?", "Wole Soyinka", "Chinua Achebe", "Buchi Emecheta", "He was the first African to win it."],
      ["Olumo Rock is in which city?", "Abeokuta", "Jos", "Enugu", "Abeokuta means “under the rock”."],
      ["Which country is NOT a neighbour of Nigeria?", "Ghana", "Cameroon", "Benin", "Togo and Benin lie between Nigeria and Ghana."],
      ["What is the capital of Oyo State?", "Ibadan", "Akure", "Ilorin", "Ibadan is one of the biggest cities in Nigeria."],
      ["When is Democracy Day in Nigeria?", "12 June", "1 October", "1 January", "It has been held on 12 June since 2019."],
      ["Adire is a kind of…", "Dyed cloth", "Drum", "Soup", "Yoruba artists make adire patterns with indigo dye."],
      ["What was the capital of Nigeria before Abuja?", "Lagos", "Ibadan", "Kaduna", "The capital moved from Lagos in 1991."],
      ["What is the capital of Rivers State?", "Port Harcourt", "Calabar", "Benin City", "Port Harcourt is a busy port in the Niger Delta."],
    ],
  },
  space: {
    younger: [
      ["Which planet do we live on?", "Earth", "Mars", "Saturn", "Earth is the only planet we know that has life."],
      ["What gives us light in the day?", "The Sun", "The Moon", "A cloud", "The Sun is a star, and the closest one to us."],
      ["What shape is the Earth?", "Round like a ball", "Flat like a plate", "Square like a box", "Photos from space show our round planet."],
      ["What does a rocket do?", "Flies into space", "Swims in the sea", "Digs holes", "Rockets need huge power to leave the Earth."],
      ["Who travels into space?", "An astronaut", "A farmer", "A baker", "Astronauts train for years before they fly."],
      ["Which planet has big bright rings?", "Saturn", "Earth", "Mars", "Saturn’s rings are made of ice and rock."],
      ["When is it easiest to see the stars?", "At night", "At noon", "At breakfast", "In the day, the bright sky hides them."],
      ["Which is the biggest?", "The Sun", "The Earth", "The Moon", "More than a million Earths would fit inside the Sun."],
      ["Which planet is called the Red Planet?", "Mars", "Venus", "Neptune", "Rust in its soil makes Mars look red."],
      ["What goes around the Earth?", "The Moon", "The Sun", "Mars", "The Moon takes about a month to go round."],
      ["What do astronauts wear outside in space?", "A spacesuit", "A swimsuit", "A raincoat", "A spacesuit gives them air and keeps them safe."],
      ["What do we use to see faraway stars?", "A telescope", "A microscope", "A mirror", "A telescope makes faraway things look bigger."],
    ],
    older: [
      ["How many planets go around our Sun?", "8", "7", "10", "Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune."],
      ["Which planet is the largest?", "Jupiter", "Saturn", "Earth", "All the other planets would fit inside Jupiter."],
      ["Which planet is closest to the Sun?", "Mercury", "Venus", "Mars", "A year on Mercury lasts only 88 Earth days."],
      ["What causes day and night?", "The Earth spinning", "The Sun moving", "Clouds", "The Earth turns once every 24 hours."],
      ["What is the name of our galaxy?", "The Milky Way", "Andromeda", "The Big Dipper", "It holds at least 100 billion stars."],
      ["Who was the first person to walk on the Moon?", "Neil Armstrong", "Yuri Gagarin", "Mae Jemison", "He stepped onto the Moon in July 1969."],
      ["How long does the Earth take to go around the Sun?", "About 365 days", "About 30 days", "24 hours", "One trip around the Sun is one year."],
      ["Which is the hottest planet?", "Venus", "Mercury", "Mars", "Venus has thick clouds that trap the heat."],
      ["Who was the first person in space?", "Yuri Gagarin", "Neil Armstrong", "Valentina Tereshkova", "He flew around the Earth in April 1961."],
      ["Why does the Moon shine?", "It reflects sunlight", "It is on fire", "It has lamps", "The Moon makes no light of its own."],
      ["What do we call a picture made by joining stars?", "A constellation", "A comet", "A crater", "Orion the hunter is a famous one."],
      ["What pulls the planets around the Sun?", "Gravity", "Wind", "Magnets", "The Sun’s gravity keeps the planets in orbit."],
    ],
  },
};
