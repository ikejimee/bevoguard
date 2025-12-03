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
    const FRONTEND_HOST = process.env.CI
      ? "http://host.docker.internal:3000"
      : "http://localhost:3000";

    driver = await new Builder()
      .usingServer("http://selenium:4444/wd/hub")
      .forBrowser("chrome")
      .build();
  });

  afterAll(async () => {
    if (driver) await driver.quit();
  });

  test("Home page loads and shows welcome text", async () => {
    const el = await driver.wait(
      until.elementLocated(By.css(".display-4")),
      5000
    );
    const text = await el.getText();
    expect(text).toContain("Welcome to BevoGuard");
  });

  test("Locations page displays header", async () => {
    await driver.get(`${FRONTEND_HOST}/locations`);
    const el = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Locations')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  test("Events page displays header", async () => {
    await driver.get(`${FRONTEND_HOST}/events`);
    const el = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Events')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  test("Resources page displays header", async () => {
    await driver.get(`${FRONTEND_HOST}/resources`);
    const el = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(),'Resources')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  test("Home link exists in the navigation bar", async () => {
    await driver.get(`${FRONTEND_HOST}`);
    const el = await driver.wait(
      until.elementLocated(By.xpath("//a[contains(text(),'BevoGuard')]")),
      5000
    );
    expect(el).toBeDefined();
  });

  test("Navigation bar is present", async () => {
    await driver.get(`${FRONTEND_HOST}`);
    const nav = await driver.wait(until.elementLocated(By.css("nav")), 5000);
    expect(nav).toBeDefined();
  });

  test("Home page has a background image", async () => {
    await driver.get(`${FRONTEND_HOST}`);
    const container = await driver.findElement(By.css(".home-background"));
    const bgImage = await container.getCssValue("background-image");
    expect(bgImage).toMatch(/url\(/);
  });

  test("Locations page has at least one location card", async () => {
    await driver.get(`${FRONTEND_HOST}/locations`);
    const el = await driver.wait(until.elementLocated(By.css(".card")), 5000);
    expect(el).toBeDefined();
  });

  test("Events page has at least one event card", async () => {
    await driver.get(`${FRONTEND_HOST}/events`);
    const el = await driver.wait(until.elementLocated(By.css(".card")), 5000);
    expect(el).toBeDefined();
  });

  test("Resources page has at least one resource card", async () => {
    await driver.get("http://localhost:3000/resources");
    const el = await driver.wait(until.elementLocated(By.css(".card")), 5000);
    expect(el).toBeDefined();
  });
});
