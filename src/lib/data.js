import { parse } from 'yaml';
import { marked } from 'marked';
import labSource from '../data/lab.yaml?raw';
import professorSource from '../data/professor.yaml?raw';
import membersSource from '../data/members.yaml?raw';
import researchSource from '../data/research.yaml?raw';
import papersSource from '../data/publications.yaml?raw';
import en from '../data/positions.en.md?raw';
import ko from '../data/positions.ko.md?raw';

export const [lab, professor, members, research, papers] =
  [labSource, professorSource, membersSource, researchSource, papersSource].map(s => parse(s));
export const positions = { en: marked.parse(en), ko: marked.parse(ko.replace(/\*\*([^*\n]+)\*\*(?=[가-힣])/g,'<strong>$1</strong>')) };
export const labels = {
  home: lab.name,
  research: { en: 'Research', ko: '연구' },
  professor: { en: 'Professor', ko: '교수 소개' },
  members: { en: 'Members', ko: '구성원' },
  publications: { en: 'Publications', ko: '논문' },
  positions: { en: 'Open positions', ko: '연구원 모집' }
};
export const kinds = {
  journals: {en: 'Journal publications', ko: '저널 논문'},
  conferences: {en: 'Conference papers', ko: '학술대회 논문'},
  review: {en: 'Under review', ko: '심사 중인 논문'}
};
export const nav = ['research', 'professor', 'members', 'publications'];
export const langs = ['en','ko'];
export const link = (lang, key='home') => (lang==='ko'?'/ko/':'/')+(key==='home'?'':key+'/');
export const num = i => String(i+1).padStart(2, '0');
