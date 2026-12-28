/* What people shout, and what an order says, only while it is true: the keys are the ones `happening` in bulletins.js gives, plus river and rail for where the door is. All jokes. Shouts under 60 letters, notes under 80. No rendering. */
export const SHOUTS_NOW = {
  snow: ['I just shoveled that', 'You hit my snowman. He had a family', 'Those are my chair and my spot', 'It took me an hour to put on these boots'],
  rain: ['That puddle was minding its own business', 'I was dry. That was my whole day', 'My amp is in this bag', 'You splash like a landlord'],
  fog: ['I heard you before I saw you, and I heard you wrong', 'Turn your lights on, coward', 'Was that a van or a feeling'],
  windstorm: ['I already lost my hat, take the rest', 'The wind did that, but you helped', 'My flyers! All two hundred of them'],
  brick: ['These bricks were laid by hand and so was I', 'That is not a drum fill, that is my street', 'You lost a hubcap in 1996 and it is still here'],
  tracks: ['The train has better manners', 'Stop, look, listen. You did none'],
  festival: ['I am in line for a corn dog', 'This is the family area', 'I lost my band in this crowd', 'You need a wristband for that'],
  crew: ['We are a group. We signed up for this', 'Buddy system! Where is your buddy'],
  finds: ['Are you the one who reads the plaques', 'You have passed my house nine times'],
};
export const NOTES_NOW = {
  snow: ['Follow the footprints. Those are mine. I came back', 'Do not park in the spot with the chair. People have moved away over less', 'The steps are ice. I will lower a basket', 'There is a snowman by the door. He is not who ordered'],
  rain: ['Use the back, the front is a pond', 'Leave it under the porch, on the dry amp', 'My umbrella is yours if you make it', 'Please hold the bag upside down so the fries stay dry'],
  fog: ['I will stand outside and play a note. Drive toward it', 'You are close. Or you are in Grandview', 'Porch light is on. So is everybody’s. Good luck'],
  windstorm: ['Hold on to the lid', 'Put a brick on it', 'If it blows away, follow it. I will'],
  brick: ['Brick street. If the soup makes it, I will write you a song', 'Take the brick slowly. I ordered a milkshake', 'You will hear yourself arriving'],
  river: ['Mind the geese. They do not mind you', 'If you hit water, back up', 'By the river. I can see you from here. Left'],
  rail: ['If the train is on, sit tight. Everybody else is', 'Past the tracks. It is loud, so I will not hear you. Text', 'Knock between trains'],
  festival: ['Come in behind the porta johns. I am sorry', 'I am at the festival. I ordered because the line is 90 minutes', 'Tell the guy at the gate you are with the band'],
};
/** Shouts for a list of keys. */
export const shoutsNow = (keys) => keys.flatMap((k) => SHOUTS_NOW[k] || []);
/** Notes for a list of keys. */
export const notesNow = (keys) => keys.flatMap((k) => NOTES_NOW[k] || []);
