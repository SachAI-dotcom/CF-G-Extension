import fs from 'fs';
import { createTestcase } from './generateTestcase';
import { getCorrectCode,getUserCode } from './getCode';
const url = window.location.href;
function parseCodeforcesUrl(url) {
  const patterns = [
    // /contest/1234/problem/A
    /codeforces\.com\/contest\/(\d+)\/problem\/([A-Za-z0-9]+)/,
    // /problemset/problem/1234/A
    /codeforces\.com\/problemset\/problem\/(\d+)\/([A-Za-z0-9]+)/,
    // /gym/123456/problem/A
    /codeforces\.com\/gym\/(\d+)\/problem\/([A-Za-z0-9]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return {
        contestId: match[1],
        problemId: match[2].toUpperCase(),
      };
    }
  }

  return null; 
}
let creds;
creds = parseCodeforcesUrl(url);
//returns an object // → { contestId: "1234", problemId: "A" }
if(!creds){
    console.log("Invalid url")
}
const contestId = creds.contestId;
let userCode = null;
//User submission id
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "FORM_SUBMITTED") {
    
    chrome.storage.local.get("formData", async ({ formData.submissionId }) => {
      console.log("Submission ID received:", formData.submissionId);
      const submissionId = formData.submissionId;
       userCode = getUserCode(submissionId);
      
    });
  }
});
const correctCode = getCorrectCode(contestId);



console.log(code);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "GET_CODES") {
        sendResponse({ correctCode, wrongCode, testCaseGen });
    }
});

//


