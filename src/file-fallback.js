// Direct-file fallback: ES modules are commonly blocked when index.html is opened via file://.
// This renderer keeps the original demo visible in that mode; the normal module remains authoritative
// for HTTP/GitHub Pages deployments.
(function renderDirectFileDemo() {
  if (window.location.protocol !== "file:") return;

  const root = document.getElementById("demoRoot");
  const nav = document.getElementById("taskNav");
  if (!root || !nav) return;

  const methods = [
    ["Source", "origin.wav"],
    ["SDEdit", "sdedit.wav"],
    ["AudioEditor", "audioeditor.wav"],
    ["SmartDJ", "smartdj.wav"],
    ["Ours", "ours.wav"],
  ];

  const sections = [
    ["add", "Add", "Insert a new sound while preserving the rest of the scene.", [
      ["00001948", "Add a Clapping noise ahead on the right, a short distance away."],
      ["00005700", "Add a Burping and eructation sound directly to your left, nearby."],
      ["00006080", "Place the Bicycle bell sound ahead in front, a moderate distance away."],
    ]],
    ["remove", "Remove", "Remove the specified sound event from the spatial mixture.", [
      ["00005163", "remove the Bass drum sound."],
      ["00005227", "Eliminate the cow mooing sound."],
      ["00014933", "Remove the Zipper (clothing) from the scene."],
    ]],
    ["extract", "Extract", "Keep the requested source and remove unrelated events.", [
      ["00005073", "Remove all sounds except the explosion."],
      ["00009100", "Strip away everything but the Zipper (clothing)."],
      ["00014169", "Keep the Tick-tock and remove all other audio."],
      ["00026159", "Extract the Chirp and tweet from the mix."],
    ]],
    ["angle_change", "Angle Change", "Change the angular position of a specified sound event.", [
      ["00003552", "Relocate the sheep goat bleating from ahead on the right to ahead on the left, without changing distance."],
      ["00004656", "Move the Squeak sound around you from directly to your left to behind on the right."],
      ["00006354", "Take the door knocking from ahead on the right and shift it to behind, same distance."],
    ]],
    ["distance_change", "Distance Change", "Change the distance position of a specified sound event.", [
      ["00000144", "Move the Bark sound farther away, from behind on the right, a short distance away to behind on the right, a fair distance away."],
      ["00000964", "Take the Mechanical fan from ahead on the left, a short distance away and push it farther to ahead on the left, a fair distance away."],
      ["00003315", "Relocate the Scissors from directly to your left, a moderate distance away to directly to your left, a short distance away, closer to you."],
      ["00003842", "Extend the spraying sound from directly behind, nearby out to directly behind, a fair distance away."],
    ]],
    ["room_change", "Room Change", "Transfer the acoustic room character for the edited sound field.", [
      ["00009704", "Shrink the room to a small space."],
      ["00015514", "Switch from a large room to a huge room."],
      ["00016354", "Shrink the acoustic space to medium."],
    ]],
    ["angle_motion", "Angle Motion", "Move a specified sound event dynamically.", [
      ["00013774", "Make the Gasp circle around you from directly to your right to behind on the left."],
      ["00015392", "Make the Shatter arc from directly left to directly to your right at a constant distance."],
      ["00021964", "Let the Screaming revolve around you from behind on the right to directly in front."],
      ["00028953", "Let the Writing travel along an arc from ahead on the right to directly to your left."],
    ]],
    ["distance_motion", "Distance Motion", "Edit motion toward or away from the listener dynamically.", [
      ["00000360", "Make the Trickle and dribble sound approach from behind on the right gradually."],
      ["00006987", "Make the Applause gradually recede from ahead on the right."],
      ["00009671", "The Mechanical fan advances from directly to your right toward you."],
    ]],
    ["multi", "Multi", "Perform multiple tasks at once.", [
      ["00034713op3", "Have the traffic and roadway noise recede from directly to your left, while adding cutlery and silverware nearby behind-left and a gunshot a short distance to the right."],
      ["00031229op3", "Make the cat meowing quieter, move the burping sound from behind-left to directly behind you, and place applause and cheering a short distance to the right."],
      ["00020065", "Shift the shattering sound from directly behind to an elevated position behind-right, and add a cricket sound directly behind at a short distance."],
      ["00009244op4", "Move the door knocking to the left and make it louder, while the accelerating engine sound travels from behind-right toward front-right and a bird chirp is added on the left."],
      ["00005344", "Remove the writing sound from the scene, and insert a nearby scissors sound ahead-left."],
    ]],
  ];

  function pauseOtherAudio(current) {
    document.querySelectorAll("audio").forEach((audio) => {
      if (audio !== current) audio.pause();
    });
  }

  function makeCell(tag, className, text) {
    const cell = document.createElement(tag);
    cell.className = className;
    if (text) cell.textContent = text;
    return cell;
  }

  nav.replaceChildren();

  sections.forEach(([sectionId, title, summary, samples]) => {
    const link = document.createElement("a");
    link.className = "task-link";
    link.href = `#${sectionId}`;
    link.textContent = title;
    nav.appendChild(link);

    const section = document.createElement("section");
    section.id = sectionId;
    section.className = "task-section";

    const header = document.createElement("div");
    header.className = "section-header";
    const heading = document.createElement("h2");
    heading.textContent = title;
    const description = document.createElement("p");
    description.className = "section-summary";
    description.textContent = summary;
    header.append(heading, description);
    section.appendChild(header);

    const table = document.createElement("table");
    table.className = "audio-table";
    const body = document.createElement("tbody");

    samples.forEach(([sampleId, caption]) => {
      const captionRow = document.createElement("tr");
      captionRow.className = "sample-caption-row";
      const captionCell = makeCell("td", "caption-cell sample-caption-cell", caption);
      captionCell.colSpan = methods.length;
      captionCell.title = caption;
      captionRow.appendChild(captionCell);
      body.appendChild(captionRow);

      const methodRow = document.createElement("tr");
      methodRow.className = "sample-method-row";
      methods.forEach(([label]) => {
        methodRow.appendChild(makeCell("td", "method-label-cell", label));
      });
      body.appendChild(methodRow);

      const audioRow = document.createElement("tr");
      audioRow.className = "sample-audio-row";
      methods.forEach(([label, filename]) => {
        const cell = makeCell("td", "audio-cell");
        const stem = filename.replace(/\.wav$/i, "");
        const image = document.createElement("img");
        image.className = "spectrogram-img";
        image.loading = "lazy";
        image.decoding = "async";
        image.src = `./assets/spectrograms/${sectionId}/${sampleId}/${stem}.png`;
        image.alt = `${title} ${sampleId} ${label} spectrogram`;
        image.onerror = () => image.remove();

        const audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "none";
        audio.src = `./assets/audios/${sectionId}/${sampleId}/${filename}`;
        audio.setAttribute("aria-label", `${title} ${sampleId} ${label}`);
        audio.addEventListener("play", () => pauseOtherAudio(audio));
        cell.append(image, audio);
        audioRow.appendChild(cell);
      });
      body.appendChild(audioRow);
    });

    table.appendChild(body);
    section.appendChild(table);
    root.appendChild(section);
  });

  const realFoaLink = document.createElement("a");
  realFoaLink.className = "task-link";
  realFoaLink.href = "#real_foa";
  realFoaLink.textContent = "Real_foa";
  nav.appendChild(realFoaLink);
})();
