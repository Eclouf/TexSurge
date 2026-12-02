//
// Author(s):
// Fr. Matthew Spencer, OSJ <mspencer@osjusa.org>
//
// Copyright (c) 2008-2016 Fr. Matthew Spencer, OSJ
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in
// all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.
//

'use strict';

export * from './Exsurge.Core.js'
export * from './Exsurge.Text.js'
export * from './Exsurge.Glyphs.js'
export * from './Exsurge.Drawing.js'
export * from './Exsurge.Chant.js'
export * from './Exsurge.Chant.ChantLine.js'
export * from './Exsurge.Chant.LineBreaking.js'
export * from './Exsurge.Chant.Markings.js'
export * from './Exsurge.Chant.Signs.js'
export * from './Exsurge.Chant.Neumes.js'
export * from './Exsurge.Gabc.js'
export * from './Exsurge.Nabc.js'
export * from './Exsurge.Distances.js'
export * from './Exsurge.Titles.js'
export * from './greextraGlyphs.js'
export * from './colors.js'
export * from './ledgerLines.js'

// names that the hand-written typings had for these, before exsurge was in TypeScript
import type { ChantNotationElement } from './Exsurge.Drawing.js'
import type { Language } from './Exsurge.Text.js'
/** a notation in a score (see ChantNotationElement) */
export type ChantNotation = ChantNotationElement
/** a language that lyrics are centered for (see Language) */
export type ExsurgeLanguage = Language
