const fs = require('fs');
const content = fs.readFileSync('dist/assets/index-EDT7YjJx.js', 'utf8');

// Find the string that marks the screens array start
const searchStr = 'id:1,module:"MODULE 1: USER ACCOUNT, ONBOARDING & PROFILE"';
const startIndex = content.indexOf(searchStr);

if (startIndex === -1) {
  console.log("Could not find the start of SCREENS_DATA");
  process.exit(1);
}

// Find the start bracket of the array preceding the searchStr
let arrayStartIndex = startIndex;
while (arrayStartIndex > 0 && content[arrayStartIndex] !== '[') {
  arrayStartIndex--;
}

console.log("Array starts at index:", arrayStartIndex);

// We want to find the matching closing bracket for this array
let bracketCount = 1;
let index = arrayStartIndex + 1;
while (index < content.length && bracketCount > 0) {
  if (content[index] === '[') {
    bracketCount++;
  } else if (content[index] === ']') {
    bracketCount--;
  }
  index++;
}

const arrayEndIndex = index;
console.log("Array ends at index:", arrayEndIndex);

const extractedArrayStr = content.slice(arrayStartIndex, arrayEndIndex);
console.log("Extracted substring length:", extractedArrayStr.length);

// Let's write a script to format and output this as a nice TypeScript array
// To do this beautifully, we can parse it as JS (using eval since it's safe and is our own build, or JSON parsing if we clean it up).
// Let's execute eval to get the actual JavaScript object, then use JSON.stringify or custom formatting!
try {
  const parsedArray = eval(extractedArrayStr);
  console.log("Successfully parsed array! Length of array:", parsedArray.length);
  
  // Format the array into beautiful TypeScript code
  let tsOutput = 'export const SCREENS_DATA: ScreenConfig[] = [\n';
  
  parsedArray.forEach((screen, i) => {
    tsOutput += '  {\n';
    tsOutput += `    id: ${screen.id},\n`;
    tsOutput += `    module: "${screen.module}",\n`;
    tsOutput += `    moduleIndex: ${screen.moduleIndex},\n`;
    tsOutput += `    name: "${screen.name}",\n`;
    tsOutput += `    purpose: "${screen.purpose.replace(/"/g, '\\"')}",\n`;
    
    // sees array
    tsOutput += '    sees: [\n';
    screen.sees.forEach(s => {
      tsOutput += `      "${s.replace(/"/g, '\\"')}",\n`;
    });
    tsOutput += '    ],\n';
    
    // mockup object
    tsOutput += '    mockup: {\n';
    tsOutput += `      type: "${screen.mockup.type}",\n`;
    tsOutput += `      title: "${screen.mockup.title.replace(/"/g, '\\"')}",\n`;
    tsOutput += `      subtitle: "${screen.mockup.subtitle.replace(/"/g, '\\"')}",\n`;
    tsOutput += '      details: [\n';
    screen.mockup.details.forEach(d => {
      tsOutput += `        "${d.replace(/"/g, '\\"')}",\n`;
    });
    tsOutput += '      ]\n';
    tsOutput += '    },\n';
    
    // specialRules array
    tsOutput += '    specialRules: [\n';
    screen.specialRules.forEach(r => {
      tsOutput += `      "${r.replace(/"/g, '\\"')}",\n`;
    });
    tsOutput += '    ],\n';
    
    // actions array
    tsOutput += '    actions: [\n';
    screen.actions.forEach(act => {
      tsOutput += `      { label: "${act.label.replace(/"/g, '\\"')}", targetId: ${act.targetId}, description: "${act.description.replace(/"/g, '\\"')}" },\n`;
    });
    tsOutput += '    ]\n';
    
    tsOutput += i === parsedArray.length - 1 ? '  }\n' : '  },\n';
  });
  
  tsOutput += '];\n';
  
  // Let's write the generated TypeScript to a file
  fs.writeFileSync('extracted_screens_data.txt', tsOutput, 'utf8');
  console.log("Successfully wrote formatted screens data to extracted_screens_data.txt");
  
} catch (e) {
  console.error("Error during parsing or formatting:", e);
}
