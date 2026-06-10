export const CAPTIONS = {
  add: {
    "00001948": "Add a Clapping noise ahead on the right, a short distance away.",
    "00005700": "Add a Burping and eructation sound directly to your left, nearby.",
    "00006080": "Place the Bicycle bell sound directly in front, a moderate distance away.",
  },
  remove: {
    "00005163": "remove the Bass drum sound.",
    "00005227": "Eliminate the cow mooing sound.",
    "00012600": "cut out the tapping clicking clanking.",
    "00014933": "Remove the Zipper (clothing) from the scene.",
  },
  extract: {
    "00005073": "Remove all sounds except the explosion.",
    "00009100": "Strip away everything but the Zipper (clothing).",
    "00014169": "Keep the Tick-tock and remove all other audio.",
    "00026159": "Extract the Chirp and tweet from the mix.",
  },
  angle_change: {
    "00003552": "Relocate the sheep goat bleating from ahead on the right to ahead on the left, without changing distance.",
    "00004418": "Shift the Cutlery and silverware from directly to your right to ahead on the left, keeping the same distance.",
    "00004656": "Move the Squeak sound around you from directly to your left to behind on the right.",
    "00006354": "Take the door knocking from ahead on the right and shift it to behind, same distance.",
  },
  distance_change: {
    "00000144": "Move the Bark sound farther away, from behind on the right, a short distance away to behind on the right, a fair distance away.",
    "00000964": "Take the Mechanical fan from ahead on the left, a short distance away and push it farther to ahead on the left, a fair distance away.",
    "00003315": "Relocate the Scissors from directly to your left, a moderate distance away to directly to your left, a short distance away, closer to you.",
    "00003842": "Extend the spraying sound from directly behind, nearby out to directly behind, a fair distance away.",
  },
  room_change: {
    "00009704": "Shrink the room to a small space.",
    "00015514": "Switch to a huge room.",
    "00016354": "Shrink the acoustic space to medium.",
  },
  angle_motion: {
    "00013774": "Make the Gasp circle around you from directly to your right to behind on the left.",
    "00015392": "Make the Shatter arc from directly left to directly to your right at a constant distance.",
    "00021964": "Let the Screaming revolve around you from behind on the right to directly in front.",
    "00028953": "Let the Writing travel along an arc from ahead on the right to directly to your left.",
  },
  distance_motion: {
    "00000360": "Make the Trickle and dribble sound approach from behind on the right gradually.",
    "00006987": "Make the Applause gradually recede from ahead on the right.",
    "00009671": "The Mechanical fan advances from directly to your right toward you.",
  },
  multi: {
    "00034713op3": "Have the traffic and roadway noise recede from directly to your left, while adding cutlery and silverware nearby behind-left and a gunshot a short distance to the right.",
    "00031229op3": "Make the cat meowing quieter, move the burping sound from behind-left to directly behind you, and place applause a short distance to the right.",
    "00020065": "Shift the shattering sound from directly behind to an elevated position behind-right, and add a cricket sound directly behind at a short distance.",
    "00009244op4": "Move the door knocking to the left and make it louder, while the accelerating engine sound travels from behind-right toward front-right and a bird chirp is added on the left.",
    "00005344": "Remove the writing sound from the scene, and insert a nearby scissors sound ahead-left.",
  },
};

export function getCaption(sectionId, sampleId) {
  const sectionCaptions = CAPTIONS[sectionId];
  if (!sectionCaptions) return null;
  return sectionCaptions[sampleId] || null;
}
