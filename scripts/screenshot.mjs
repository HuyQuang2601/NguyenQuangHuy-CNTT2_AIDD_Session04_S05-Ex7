import puppeteer from 'puppeteer-core';
import {mkdirSync, writeFileSync} from 'node:fs';

const OUT = 'evidence';
const API = 'http://localhost:5191';
mkdirSync(OUT, {recursive: true});

const saveJson = async (name, path) => {
  const response = await fetch(`${API}${path}`);
  const data = await response.json();
  writeFileSync(`${OUT}/${name}`, `${JSON.stringify(data, null, 2)}\n`);
  return data;
};

await saveJson('api-01-rooms.json', '/api/rooms');
await saveJson('api-02-bookings-room1.json', '/api/bookings?roomId=1');
await saveJson('api-03-bookings-room2-empty.json', '/api/bookings?roomId=2');
await saveJson('api-04-bookings-room3.json', '/api/bookings?roomId=3');
await saveJson('api-05-bookings-owner-nam.json', '/api/bookings?owner=Nam');

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-proxy-server', '--window-size=1280,900'],
});
const page = await browser.newPage();
page.on('pageerror', (err) => console.log('PAGEERROR', err.message));
await page.setViewport({width: 1280, height: 900});

const clickNav = async (label) => {
  await page.evaluate((text) => {
    [...document.querySelectorAll('.nav-btn')].find((button) => button.textContent === text)?.click();
  }, label);
};

await page.goto('http://localhost:5190/', {waitUntil: 'networkidle0', timeout: 30000});
await page.waitForSelector('.room-card', {timeout: 15000});
await page.screenshot({path: `${OUT}/01-rooms.png`, fullPage: true});

await clickNav('Đặt phòng');
await page.waitForSelector('form', {timeout: 10000});
await page.screenshot({path: `${OUT}/02-book.png`, fullPage: true});

await clickNav('Lịch của tôi');
await page.waitForSelector('.booking-card', {timeout: 10000});
await page.screenshot({path: `${OUT}/03-my.png`, fullPage: true});

await clickNav('Lịch theo phòng');
await page.waitForSelector('.schedule-controls select', {timeout: 10000});
await page.waitForFunction(() => document.querySelector('.booking-title')?.textContent.includes('Họp nhóm tuần'), {timeout: 10000});
await page.screenshot({path: `${OUT}/04-schedule-room1.png`, fullPage: true});

await page.select('.schedule-controls select', '2');
await page.waitForFunction(() => document.body.textContent.includes('Phòng Trúc chưa có lịch đặt phòng.'), {timeout: 10000});
await page.screenshot({path: `${OUT}/05-schedule-room2-empty.png`, fullPage: true});

await page.select('.schedule-controls select', '3');
await page.waitForFunction(() => document.querySelector('.booking-title')?.textContent.includes('Demo cho khách'), {timeout: 10000});
await page.screenshot({path: `${OUT}/06-schedule-room3.png`, fullPage: true});

await browser.close();
