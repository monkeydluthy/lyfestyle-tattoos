export const PLACEMENT_GROUPS = [
  {
    key: 'arm',
    label: 'Arm',
    values: ['Arm', 'Upper arm', 'Forearm', 'Forearm/hand'],
  },
  {
    key: 'hand',
    label: 'Hand',
    values: ['Hand', 'Wrist'],
  },
  {
    key: 'chest-torso',
    label: 'Chest and torso',
    values: ['Chest', 'Torso', 'Ribs'],
  },
  {
    key: 'back-shoulder',
    label: 'Back and shoulder',
    values: ['Back', 'Shoulder', 'Shoulder blade', 'Upper back/neck'],
  },
  {
    key: 'leg-hip',
    label: 'Leg and hip',
    values: ['Calf', 'Thigh', 'Leg/knee', 'Hip'],
  },
  {
    key: 'foot',
    label: 'Foot',
    values: ['Foot'],
  },
];

const OTHER = { key: 'other', label: 'Other', values: [] };

const VALUE_TO_KEY = new Map(
  PLACEMENT_GROUPS.flatMap((group) =>
    group.values.map((value) => [value.toLowerCase(), group.key])
  )
);

export function placementGroupKey(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  return VALUE_TO_KEY.get(text.toLowerCase()) || OTHER.key;
}

export function readPlacementParam(param) {
  const text = String(param || '').trim();
  if (!text) return '';
  if (text === OTHER.key || PLACEMENT_GROUPS.some((group) => group.key === text)) {
    return text;
  }
  return placementGroupKey(text);
}

export function placementGroupsFor(works) {
  const present = new Set(
    works.map((work) => placementGroupKey(work.placement)).filter(Boolean)
  );
  const groups = PLACEMENT_GROUPS.filter((group) => present.has(group.key));
  if (present.has(OTHER.key)) groups.push(OTHER);
  return groups;
}
