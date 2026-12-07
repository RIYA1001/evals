import { describe, expect, it } from 'vitest';
import {
  positiveInteger,
  readExperimentFilters,
  readFlag,
  readRepeatedFlag,
} from './cli-args.js';

describe('readFlag', () => {
  it('reads flags in both --name value and --name=value form', () => {
    expect(readFlag(['--runs', '3'], 'runs')).toBe('3');
    expect(readFlag(['--runs=3'], 'runs')).toBe('3');
    expect(readFlag(['--other', 'x'], 'runs')).toBeUndefined();
    expect(() => readFlag(['--runs'], 'runs')).toThrow(
      '--runs requires a value'
    );
    expect(() => readFlag(['--runs', '--other'], 'runs')).toThrow(
      '--runs requires a value'
    );
    expect(() => readFlag(['--runs='], 'runs')).toThrow(
      '--runs requires a value'
    );
  });
});

describe('readRepeatedFlag', () => {
  it('reads repeated values and returns an empty list for an omitted flag', () => {
    expect(
      readRepeatedFlag(['--eval=one,, two,', '--eval', 'three'], 'eval')
    ).toEqual(['one', 'two', 'three']);
    expect(readRepeatedFlag(['--suite=benchmark'], 'eval')).toEqual([]);
  });

  it.each(['eval', 'suite', 'experiment'])(
    'rejects an empty value for --%s',
    (name) => {
      const flag = `--${name}`;
      for (const args of [
        [flag],
        [flag, '--dry'],
        [flag, ''],
        [flag, ' , , '],
        [`${flag}=`],
        [`${flag}= , , `],
        [`${flag}=example`, `${flag}=`],
      ]) {
        expect(() => readRepeatedFlag(args, name)).toThrow(
          `${flag} requires a value`
        );
      }
    }
  );
});

describe('positiveInteger', () => {
  it('rejects non-positive-integer CLI options', () => {
    expect(positiveInteger('3', 'runs')).toBe(3);
    expect(() => positiveInteger('0', 'runs')).toThrow(
      '--runs must be a positive integer'
    );
    expect(() => positiveInteger('-1', 'runs')).toThrow(
      '--runs must be a positive integer'
    );
    expect(() => positiveInteger('1.5', 'runs')).toThrow(
      '--runs must be a positive integer'
    );
    expect(() => positiveInteger('abc', 'runs')).toThrow(
      '--runs must be a positive integer'
    );
  });
});

describe('readExperimentFilters', () => {
  it('reads repeated and comma-separated experiment names', () => {
    expect(
      readExperimentFilters(['--experiment', 'grok-4.7,codex-gpt-6-luna'])
    ).toEqual(['grok-4.7', 'codex-gpt-6-luna']);
    expect(() =>
      readExperimentFilters(['--experiment', 'benchmark/grok-4.7'])
    ).toThrow('Expected an experiment name');
  });
});
