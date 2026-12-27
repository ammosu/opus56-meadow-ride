import './extras.css';
import { RideControls } from './controls.js';
import { Guide } from './guide.js';
import { Records } from './records.js';
import { Book } from './book.js';
import { Rides } from './rides.js';

export class Extras {
  constructor(game) {
    this.g = game;
    this.controls = new RideControls(game);
    this.guide = new Guide(game);
    this.records = new Records(game);
    this.rides = new Rides(this);
    this.book = new Book(this);
  }
  menu(on) {
    this.controls.menu(on);
    this.g.ui.setMenu(on);
    if (on && this.rides.active) this.book.open();
  }
  enter(save) {
    this.guide.stop = null;
    if (this.rides.active) return;
    this.guide.s = null;
    const d = this.g.story.dl;
    this.records.enter(d,save);
  }
  event(kind, result) {
    if (this.rides.active) return this.rides.event(kind,result);
    const d = this.g.story.dl, records = this.records;
    if (kind === 'go') { this.guide.start(); records.start(d); }
    if (kind === 'hurt') records.trace?.hit(d);
    if (kind === 'drop') records.trace?.sample(d,true);
    if (kind === 'paid') records.add(result);
  }
  ride(dt, events) {
    this.guide.stuck(dt);
    if (this.rides.active) return this.rides.ride();
    this.guide.ride(dt, events);
    this.records.ride(this.g.story.dl);
  }
}
