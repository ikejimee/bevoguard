const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

let driver;

jest.setTimeout(30000);

describe("Bevo Watch Selenium E2E Tests", () => {
  beforeAll(async () => {
    const options = new chrome.Options();
    options.addArguments("--headless=new");
    options.addArguments("--no-sandbox");
    options.addArguments("--disable-dev-shm-usage");

    driver = await new Builder()
      .forBrowser("chrome")
      .setChromeOptions(options)
      .build();

    await driver.get("http://localhost:3000");
  });

  afterAll(async () => {
    if (driver) await driver.quit();
  });

  // 1. Home page loads
  test("Home page loads and shows welcome text", async () => {
    const el = await driver.wait(
      until.elementLocated(By.css(".display-4")),
      5000
    );
    const text = await el.getText();
    expect(text).toContain("Welcome to BevoGuard");
  });

  // 2. Locations page header exists
  test("Locations page displays header", async () => {
    const el = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Explore Locations')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  // 3. Events page header exists
  test("Events page displays header", async () => {
    const el = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'View Events')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  // 4. Resources page header exists
  test("Resources page displays header", async () => {
    const el = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Browse Resources')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  // 5. Home link exists
  test("Home link exists", async () => {
    const el = await driver.wait(
      until.elementLocated(By.xpath("//a[contains(text(),'Home')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  // 6. Navigation bar exists
  test("Navigation bar is present", async () => {
    const nav = await driver.wait(
      until.elementLocated(By.css("nav")),
      5000
    );
    expect(nav).toBeDefined();
  });

  // 7. Home page has a background image
  test("Home page has a background image", async () => {
    await driver.get("http://localhost:3000"); // Make sure we're on the home page
    const container = await driver.findElement(By.css(".home-background")); // the div with background
    const bgImage = await container.getCssValue("background-image");
    expect(bgImage).toMatch(/url\(/); // just check that it contains a URL
  });


  // 8. Locations page has at least one card or location item
  test("Locations page has at least one location card", async () => {
    const el = await driver.wait(
      until.elementLocated(By.css(".location-card")),
      5000
    );
    expect(el).toBeDefined();
  });

  // 9. Events page has at least one event item
  test("Events page has at least one event card", async () => {
    const el = await driver.wait(
      until.elementLocated(By.css(".event-card")),
      5000
    );
    expect(el).toBeDefined();
  });

  // 10. Resources page has at least one resource item
  test("Resources page has at least one resource card", async () => {
    const el = await driver.wait(
      until.elementLocated(By.css(".resource-card")),
      5000
    );
    expect(el).toBeDefined();
  });
});
