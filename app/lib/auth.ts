import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';
import { User as AppUser, UserPreferences, PaperPortfolio } from '../types';

export class AuthService {
  static async signInWithEmail(email: string, password: string) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return { user: result.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message };
    }
  }

  static async signUpWithEmail(email: string, password: string, name: string) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user document in Firestore
      const userData: AppUser = {
        id: result.user.uid,
        email: result.user.email!,
        name,
        preferences: this.getDefaultPreferences(),
        portfolios: [],
        createdAt: new Date(),
        lastLoginAt: new Date(),
      };
      
      await setDoc(doc(db, 'users', result.user.uid), userData);
      
      return { user: result.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message };
    }
  }

  static async signInWithGoogle() {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Check if user document exists, create if not
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists()) {
        const userData: AppUser = {
          id: result.user.uid,
          email: result.user.email!,
          name: result.user.displayName || result.user.email!.split('@')[0],
          preferences: this.getDefaultPreferences(),
          portfolios: [],
          createdAt: new Date(),
          lastLoginAt: new Date(),
        };
        
        await setDoc(doc(db, 'users', result.user.uid), userData);
      } else {
        // Update last login
        await updateDoc(doc(db, 'users', result.user.uid), {
          lastLoginAt: new Date(),
        });
      }
      
      return { user: result.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message };
    }
  }

  static async signOut() {
    try {
      await signOut(auth);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  }

  static onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  static async getUserData(uid: string): Promise<AppUser | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data() as AppUser;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  }

  static async updateUserPreferences(uid: string, preferences: UserPreferences) {
    try {
      await updateDoc(doc(db, 'users', uid), {
        preferences,
        updatedAt: new Date(),
      });
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  }

  static async updateUserPortfolios(uid: string, portfolios: PaperPortfolio[]) {
    try {
      await updateDoc(doc(db, 'users', uid), {
        portfolios,
        updatedAt: new Date(),
      });
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  }

  private static getDefaultPreferences(): UserPreferences {
    return {
      id: '',
      userId: '',
      scoringWeights: {
        committeeAlignment: 0.4,
        politicianSuccessScore: 0.4,
        tradeSizeSignal: 0.2,
        filingSpeed: 0.0,
        consensusAcrossPoliticians: 0.0,
        newTickerFlag: 0.0,
        sectorMomentum: 0.0,
        portfolioOverlap: 0.0,
        tradeTypePreference: 0.0,
        chamberPartyWeighting: 0.0,
      },
      sectorFilters: [],
      chamberFilters: [],
      partyFilters: [],
      scoreThreshold: 0.5,
      dateRange: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
      theme: 'dark',
      notifications: {
        email: false,
        push: false,
        highScoreThreshold: 0.7,
      },
    };
  }
}
