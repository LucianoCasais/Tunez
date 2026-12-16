import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiVisualsService {
  private static readonly TEAM_FLAGS: Record<string, string> = {
    alg: '🇩🇿',
    arg: '🇦🇷',
    aus: '🇦🇺',
    aut: '🇦🇹',
    bel: '🇧🇪',
    bih: '🇧🇦',
    bra: '🇧🇷',
    can: '🇨🇦',
    civ: '🇨🇮',
    col: '🇨🇴',
    cpv: '🇨🇻',
    cro: '🇭🇷',
    cuw: '🇨🇼',
    cze: '🇨🇿',
    drc: '🇨🇩',
    ecu: '🇪🇨',
    egy: '🇪🇬',
    eng: '🇬🇧',
    esp: '🇪🇸',
    fra: '🇫🇷',
    ger: '🇩🇪',
    gha: '🇬🇭',
    hai: '🇭🇹',
    irn: '🇮🇷',
    irq: '🇮🇶',
    jor: '🇯🇴',
    jpn: '🇯🇵',
    kor: '🇰🇷',
    mar: '🇲🇦',
    mex: '🇲🇽',
    ned: '🇳🇱',
    nor: '🇳🇴',
    nzl: '🇳🇿',
    pan: '🇵🇦',
    par: '🇵🇾',
    por: '🇵🇹',
    qat: '🇶🇦',
    rsa: '🇿🇦',
    sau: '🇸🇦',
    sco: '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}',
    sen: '🇸🇳',
    sui: '🇨🇭',
    swe: '🇸🇪',
    tun: '🇹🇳',
    tur: '🇹🇷',
    uru: '🇺🇾',
    usa: '🇺🇸',
    uzb: '🇺🇿',
  };

  private static readonly AWARD_ICONS: Record<string, string> = {
    GOLDEN_BOOT: '👟',
    GOLDEN_GLOVE: '🥊',
    PLAYER_OF_THE_TOURNAMENT: '⭐',
    PLAYER_OF_TOURNAMENT: '⭐',
    BEST_YOUNG_PLAYER: '🌟',
    TOP_ASSISTS: '🎯',
    FAIR_PLAY: '🤝',
  };

  private static readonly TEAM_NAMES: Record<string, { es: string; en: string }> = {
    alg: { es: 'Argelia', en: 'Algeria' },
    arg: { es: 'Argentina', en: 'Argentina' },
    aus: { es: 'Australia', en: 'Australia' },
    aut: { es: 'Austria', en: 'Austria' },
    bel: { es: 'Bélgica', en: 'Belgium' },
    bih: { es: 'Bosnia y Herzegovina', en: 'Bosnia and Herzegovina' },
    bra: { es: 'Brasil', en: 'Brazil' },
    can: { es: 'Canadá', en: 'Canada' },
    civ: { es: 'Costa de Marfil', en: 'Ivory Coast' },
    col: { es: 'Colombia', en: 'Colombia' },
    cpv: { es: 'Cabo Verde', en: 'Cape Verde' },
    cro: { es: 'Croacia', en: 'Croatia' },
    cuw: { es: 'Curazao', en: 'Curacao' },
    cze: { es: 'República Checa', en: 'Czech Republic' },
    drc: { es: 'RD del Congo', en: 'DR Congo' },
    ecu: { es: 'Ecuador', en: 'Ecuador' },
    egy: { es: 'Egipto', en: 'Egypt' },
    eng: { es: 'Inglaterra', en: 'England' },
    esp: { es: 'España', en: 'Spain' },
    fra: { es: 'Francia', en: 'France' },
    ger: { es: 'Alemania', en: 'Germany' },
    gha: { es: 'Ghana', en: 'Ghana' },
    hai: { es: 'Haití', en: 'Haiti' },
    irn: { es: 'Irán', en: 'Iran' },
    irq: { es: 'Irak', en: 'Iraq' },
    jor: { es: 'Jordania', en: 'Jordan' },
    jpn: { es: 'Japón', en: 'Japan' },
    kor: { es: 'Corea del Sur', en: 'South Korea' },
    mar: { es: 'Marruecos', en: 'Morocco' },
    mex: { es: 'México', en: 'Mexico' },
    ned: { es: 'Países Bajos', en: 'Netherlands' },
    nor: { es: 'Noruega', en: 'Norway' },
    nzl: { es: 'Nueva Zelanda', en: 'New Zealand' },
    pan: { es: 'Panamá', en: 'Panama' },
    par: { es: 'Paraguay', en: 'Paraguay' },
    por: { es: 'Portugal', en: 'Portugal' },
    qat: { es: 'Catar', en: 'Qatar' },
    rsa: { es: 'Sudáfrica', en: 'South Africa' },
    sau: { es: 'Arabia Saudita', en: 'Saudi Arabia' },
    sco: { es: 'Escocia', en: 'Scotland' },
    sen: { es: 'Senegal', en: 'Senegal' },
    sui: { es: 'Suiza', en: 'Switzerland' },
    swe: { es: 'Suecia', en: 'Sweden' },
    tun: { es: 'Túnez', en: 'Tunisia' },
    tur: { es: 'Turquía', en: 'Turkey' },
    uru: { es: 'Uruguay', en: 'Uruguay' },
    usa: { es: 'Estados Unidos', en: 'United States' },
    uzb: { es: 'Uzbekistán', en: 'Uzbekistan' },
  };

  getTeamName(teamId?: string | null, lang: 'es' | 'en' = 'es'): string {
    const normalizedTeamId = (teamId ?? '').trim().toLowerCase();
    return UiVisualsService.TEAM_NAMES[normalizedTeamId]?.[lang] ?? '';
  }

  getTeamFlag(teamId?: string | null): string {
    const normalizedTeamId = (teamId ?? '').trim().toLowerCase();
    return UiVisualsService.TEAM_FLAGS[normalizedTeamId] ?? '⚽';
  }

  getTeamCrestUrl(teamId?: string | null): string {
    const normalizedTeamId = (teamId ?? '').trim().toLowerCase();
    return /^[a-z]{2,4}$/.test(normalizedTeamId) ? `assets/crests/${normalizedTeamId}.svg` : '';
  }

  getFinalChatMessageIcon(messageType?: string | null): string {
    const normalizedType = (messageType ?? '').trim().toUpperCase();

    switch (normalizedType) {
      case 'CONTEXT':
        return '⚽';
      case 'PLAYER_ACTION':
        return '🎯';
      case 'OPPONENT_REACTION':
        return '🛡️';
      case 'RESULT':
        return '🥅';
      case 'SUBSTITUTION':
        return '🔁';
      case 'INJURY':
        return '🤕';
      case 'YELLOW_CARD':
        return '🟨';
      case 'RED_CARD':
        return '🟥';
      case 'RESTART':
        return '🏁';
      case 'LAST_PLAY':
        return '⚡';
      case 'FINAL':
        return '🏆';
      case 'INFO':
        return 'ℹ️';
      case 'CHAMPION':
        return '🥇';
      case 'RUNNER_UP':
        return '🥈';
      case 'THIRD_PLACE':
        return '🥉';
      default:
        return '💬';
    }
  }

  getLiveEventIcon(style?: string | null, eventType?: string | null): string {
    const normalizedStyle = (style ?? '').trim().toLowerCase();
    const normalizedEventType = (eventType ?? '').trim().toUpperCase();

    switch (normalizedStyle) {
      case 'goal':
        return '🥅';
      case 'yellow':
        return '🟨';
      case 'red':
        return '🟥';
      case 'sub':
        return '🔁';
      default:
        if (normalizedEventType.includes('KICKOFF')) {
          return '🏁';
        }

        if (normalizedEventType.includes('HALF_TIME')) {
          return '⏸️';
        }

        return '⚽';
    }
  }

  getAwardIcon(awardCode?: string | null): string {
    const normalizedCode = (awardCode ?? '').trim().toUpperCase();
    return UiVisualsService.AWARD_ICONS[normalizedCode] ?? '🏅';
  }

  getTeamHistorySectionIcon(sectionKey?: string | null): string {
    const normalizedKey = (sectionKey ?? '').trim().toLowerCase();

    if (normalizedKey === 'other-international-titles') {
      return '🏆';
    }

    if (normalizedKey.includes('world-cup')) {
      return '🌎';
    }

    return '🏅';
  }
}
