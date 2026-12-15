export const birds = {
  woodpecker: {
    name: 'Red-headed Woodpecker',
    status: 'Endangered in Canada (COSEWIC 2018) · At serious risk of disappearing from Canada.',
    identification: 'Adults have an all-red head, black-and-white wings and a white underside.',
    alt: 'Adult red-headed woodpecker perched on weathered wood, showing its red head, white underside and black-and-white wings.',
    habitat: 'Look in open woodland with mature trees. This woodpecker digs a nesting cavity in a dead tree or a dead limb. Removing those trees can take away places to raise its young.',
    food: 'It eats insects, nuts such as acorns, and berries and seeds. It stores acorns. Habitat loss can also remove food.',
    action: 'Ask a professional about keeping safe standing dead trees. Plant native trees to provide food and future habitat.',
    intro: 'Follow a cavity nester that feeds on insects, nuts and fruit.'
  },
  swift: {
    name: 'Chimney Swift',
    status: 'Threatened in Canada (COSEWIC) · Could become endangered if threats continue.',
    identification: 'Look for a dark grey-brown body, long curved wings and a short tail.',
    alt: 'Chimney swift in flight against blue sky, with long swept wings and a short tail.',
    habitat: 'Swifts once nested in large hollow trees. They also use suitable open masonry chimneys and some barns. They fix a small twig nest to a vertical wall with saliva. Capping, lining or removing suitable chimneys can take away nesting sites.',
    food: 'Swifts catch insects in flight. Fewer flying insects mean less food.',
    action: 'Grow native plants in permitted balcony pots and avoid unnecessary insecticides. Ask a local conservation group how to protect nesting sites before planning chimney work.',
    intro: 'Meet a bird that catches insects in flight and nests on sheltered vertical walls.'
  }
};

export function missionFor(hash) {
  const id = hash.split('/')[1];
  return Object.hasOwn(birds,id) ? id : null;
}
