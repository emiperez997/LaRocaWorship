import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastService } from 'angular-toastify';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: jasmine.SpyObj<AuthService>;
  let toastService: jasmine.SpyObj<ToastService>;

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['getToken', 'logout']);
    toastService = jasmine.createSpyObj('ToastService', ['error']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authService },
        { provide: ToastService, useValue: toastService },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('adds the Bearer token to backend requests', () => {
    authService.getToken.and.returnValue('abc');

    http.get(`${environment.backendUrl}/songs`).subscribe();

    const req = httpMock.expectOne(`${environment.backendUrl}/songs`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush([]);
  });

  it('does not add the token to other origins', () => {
    authService.getToken.and.returnValue('abc');

    http.get('https://example.com/data').subscribe();

    const req = httpMock.expectOne('https://example.com/data');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('does not add the token to a lookalike host', () => {
    authService.getToken.and.returnValue('abc');
    const url = `${environment.backendUrl}.evil.com/songs`;

    http.get(url).subscribe();

    const req = httpMock.expectOne(url);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('does not add the header when there is no token', () => {
    authService.getToken.and.returnValue(null);

    http.get(`${environment.backendUrl}/songs`).subscribe();

    const req = httpMock.expectOne(`${environment.backendUrl}/songs`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush([]);
  });

  it('calls logout on 401', () => {
    authService.getToken.and.returnValue('abc');

    http.get(`${environment.backendUrl}/lists`).subscribe({ error: () => {} });

    httpMock
      .expectOne(`${environment.backendUrl}/lists`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(authService.logout).toHaveBeenCalled();
  });

  it('does not call logout on 401 from login', () => {
    authService.getToken.and.returnValue(null);

    http
      .post(`${environment.backendUrl}/auth/login`, {})
      .subscribe({ error: () => {} });

    httpMock
      .expectOne(`${environment.backendUrl}/auth/login`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(authService.logout).not.toHaveBeenCalled();
  });

  it('shows a toast on server errors', () => {
    authService.getToken.and.returnValue(null);

    http.get(`${environment.backendUrl}/songs`).subscribe({ error: () => {} });

    httpMock
      .expectOne(`${environment.backendUrl}/songs`)
      .flush({}, { status: 500, statusText: 'Server Error' });

    expect(toastService.error).toHaveBeenCalled();
    expect(authService.logout).not.toHaveBeenCalled();
  });
});
