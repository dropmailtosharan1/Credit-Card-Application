import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { App } from './app';
import { MenuConfig } from './shared/models/navigation.model';
 
const menuFixture: MenuConfig = {
  user: [{ label: 'Overview', icon: 'space_dashboard', group: 'Workspace', route: 'dashboard' }],
  admin: [{ label: 'User management', icon: 'manage_accounts', group: 'Administration', route: 'admin/users' }],
} as unknown as MenuConfig;
 
describe('App', () => {
  beforeEach(async () => {
    sessionStorage.removeItem('carddemo.role');
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
      ],
    }).compileComponents();
  });
 
  function createApp() {
    const fixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('assets/data/menu.json').flush(menuFixture);
    fixture.detectChanges();
    return { fixture, compiled: fixture.nativeElement as HTMLElement };
  }
 
  it('should create the app', () => {
    const { fixture } = createApp();
    expect(fixture.componentInstance).toBeTruthy();
  });
 
  it('should render the regular user navigation', () => {
    const { compiled } = createApp();
    const items = Array.from(compiled.querySelectorAll('.nav-item')).map(el => el.textContent ?? '');
    expect(items.some(text => text.includes('Overview'))).toBeTrue();
  });
 
  it('should switch to the admin navigation', () => {
    const { fixture, compiled } = createApp();
    const adminButton = Array.from(compiled.querySelectorAll('button')).find(button => button.textContent?.trim() === 'Admin');
 
    adminButton?.click();
    fixture.detectChanges();
 
    expect(compiled.textContent).toContain('User management');
  });
});
 
 