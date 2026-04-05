window.addEventListener('message', (event) => {
    if (event.data.action === 'EXECUTE') {
        const { correctCode, wrongCode, testCaseGen } = event.data;

        // Compile once (Optimizes for V8 engine)
        const solveCorrect = new Function('input', correctCode);
        const solveWrong = new Function('input', wrongCode);
        const generator = new Function(testCaseGen);

        const ITERATIONS = 100_000_000;
        
        for (let i = 0; i < ITERATIONS; i++) {
            const input = generator();
            
            const res1 = solveCorrect(input);
            const res2 = solveWrong(input);

            if (res1 !== res2) {
                // Found it! Send it back to the popup
                parent.postMessage({ 
                    result: 'FAIL', 
                    input: input, 
                    expected: res1, 
                    got: res2 
                }, '*');
                return;
            }
        }
        parent.postMessage({ result: 'ALL_PASSED' }, '*');
    }
});