import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  const run = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Observable<boolean | UrlTree>;

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['verifyToken']);

    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: authService }],
    });

    router = TestBed.inject(Router);
  });

  it('allows navigation when the token is valid', (done) => {
    authService.verifyToken.and.returnValue(of(true));

    run().subscribe((result) => {
      expect(result).toBeTrue();
      done();
    });
  });

  it('redirects to /auth/login when the token is invalid', (done) => {
    authService.verifyToken.and.returnValue(of(false));

    run().subscribe((result) => {
      expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login');
      done();
    });
  });
});
