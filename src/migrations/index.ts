import * as migration_20261222_122753_initial from './20261222_122753_initial';
import * as migration_20261222_133210_enquiry_reference from './20261222_133210_enquiry_reference';
import * as migration_20261222_150811_contact_people from './20261222_150811_contact_people';

export const migrations = [
  {
    up: migration_20261222_122753_initial.up,
    down: migration_20261222_122753_initial.down,
    name: '20261222_122753_initial',
  },
  {
    up: migration_20261222_133210_enquiry_reference.up,
    down: migration_20261222_133210_enquiry_reference.down,
    name: '20261222_133210_enquiry_reference',
  },
  {
    up: migration_20261222_150811_contact_people.up,
    down: migration_20261222_150811_contact_people.down,
    name: '20261222_150811_contact_people'
  },
];
