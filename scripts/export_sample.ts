import fs from 'fs';
import path from 'path';
import { generateSampleDataset } from '../src/utils/sampleGenerator';

const dataset = generateSampleDataset(225);

// Write to public folder inside current workspace root
const publicDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
fs.writeFileSync(
  path.join(publicDir, 'sample_employees_dataset.json'),
  JSON.stringify(dataset, null, 2),
  'utf-8'
);

// Write to artifacts directory
const artifactDir = 'C:\\Users\\vagabond\\.gemini\\antigravity-ide\\brain\\6c44636d-bc7e-475d-a05c-555acb9d5d70';
if (fs.existsSync(artifactDir)) {
  fs.writeFileSync(
    path.join(artifactDir, 'sample_employees_dataset.json'),
    JSON.stringify(dataset, null, 2),
    'utf-8'
  );
}

console.log(`Successfully generated and exported ${dataset.length} employee records.`);
