const { Builder, By, Key, until } = require('selenium-webdriver');


function lowerCaseFirstLetter(str) {
  if (!str) {
    return str; // Handle empty or null strings
  }
  // 1. Get the first character and convert it to lowercase
  // 2. Concatenate it with the rest of the string (starting from index 1)
  return str.charAt(0).toLowerCase() + str.slice(1);
}

// Function to run your test logic
async function testSelectCities() {
    // --- Configuration ---
    let driver = await new Builder().forBrowser('chrome').build();
    const targetUrl = 'https://yekoshy.github.io/Dropdown/';
    const cityName = 'Dallas';
    const TIMEOUT = 10000; // Timeout in milliseconds

    // --- Locators ---
    // The element you click to open the dropdown
    // This element is usually added to the page body when the dropdown opens.
    const SEARCH_INPUT = By.css('textarea.select2-search__field'); 
    
    // The selected tag that appears after selection
    const SELECTED_TAG = By.xpath(`//span[text()='${cityName}']`);
    // The output message area
    const OUTPUT_MESSAGE = By.id('selected-cities');

    try {
        await driver.get(targetUrl);
        await driver.manage().window().maximize();

        console.log(`1. Navigated to ${targetUrl}`);

        // 1. Locate and click the main container to OPEN the search input
        const dropdownContainer = await driver.findElement(SEARCH_INPUT);
        
        // Wait for the container to be visible and click it
        await driver.wait(until.elementIsVisible(dropdownContainer), TIMEOUT);
        await dropdownContainer.click();
        
        console.log("2. Clicked the dropdown container to open the search field.");

        // 3. WAIT FOR THE SEARCH INPUT TO APPEAR AND BE VISIBLE
        // We only use until.elementLocated() and then pass the locator to until.elementIsVisible()
        const searchInput = await driver.wait(
            until.elementIsVisible(driver.findElement(SEARCH_INPUT)), 
            TIMEOUT, 
            'Timed out waiting for search input to be visible.'
        );
        
        console.log("3. Search input is now visible and ready.");

        // 4. Input the city name and hit the ENTER key
        await searchInput.sendKeys(cityName, Key.RETURN);

        console.log(`4. Sent input "${cityName}" and ENTER key.`);
        
        // --- ASSERTION 1: Verify the selection tag is visible ---
        const selectedTag = await driver.wait(until.elementLocated(SELECTED_TAG), TIMEOUT);
        
        if (await selectedTag.isDisplayed()) {
            console.log("✅ Assertion 1 Passed: The 'dallas' selection tag is displayed.");
        } else {
            console.error("❌ Assertion 1 Failed: The 'dallas' selection tag is NOT displayed.");
        }

        // --- ASSERTION 2: Verify the output message text ---
        const outputElement = await driver.findElement(OUTPUT_MESSAGE);
        
        // Wait until the text is updated.
        const city = lowerCaseFirstLetter(cityName);
        const expectedText= `Selected: ${city}`;
        //const expectedText = lowerCaseFirstLetter(expectedTextCapitalized);
        await driver.wait(until.elementTextIs(outputElement, expectedText), TIMEOUT);
        
        const outputText = await outputElement.getText();
        if (outputText === expectedText) {
            console.log(`✅ Assertion 2 Passed: Output message is correct: "${outputText}"`);
        } else {
            console.error(`❌ Assertion 2 Failed: Expected "${expectedText}", but got "${outputText}"`);
        }

    } catch (error) {
        // Log the actual error message
        console.error("An error occurred during the test:", error.message);
    } finally {
        await driver.quit();
        console.log("Browser closed.");
    }
}

testSelectCities();