async function getUserCode(submissionId,contestId) 
{
  const pageRes = await fetch(`https://codeforces.com/contest/${contestId}/submission/${submissionId}`);
      const html = await pageRes.text();

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const code = doc.querySelector('#program-source-text').textContent;
      return code;
    
}
async function getCorrectCode(contestId) 
{
  const result = await fetch(`https://codeforces.com/api/contest.status?contestId=${contestId}&from=1&count=1000`);
const data = await result.json();
const acceptedCodes = data.result.find(sub=>sub.verdict==="OK");
const acceptedSubmissionId = acceptedCodes.id;

const programmingLanguage = acceptedCodes.programmingLanguage;

console.log(submissionId);
const pageRes = await fetch(`https://codeforces.com/contest/${contestId}/submission/${acceptedSubmissionId}`);
const html = await pageRes.text();
const parser = new DOMParser();
const doc = parser.parseFromString(html, 'text/html');
const sourceElement = doc.querySelector('#program-source-text');
const code = sourceElement.innerText || sourceElement.textContent;
return code;
    
}

export {getCorrectCode,getUserCode};