/* Rule table for Share Market Rashifal (NEEDS REVIEW by an astrologer).
   Keep all mood rules, market hours, and reference city in this single file. */
module.exports = {
  city: { slug: 'mumbai', name: 'Mumbai', lat: 19.076, lon: 72.8777, tzMinutes: 330 },
  market: {
    preOpenStart: '09:00',
    open: '09:15',
    close: '15:30',
    openMin: 9 * 60 + 15,
    closeMin: 15 * 60 + 30
  },
  favourableHouses: [1, 3, 6, 7, 10, 11],
  unfavourableHouses: [2, 4, 5, 8, 9, 12],
  horaTradition: {
    favourable: ['Jupiter', 'Mercury', 'Venus'],
    cautious: ['Saturn', 'Mars'],
    neutral: ['Sun', 'Moon']
  },
  evaluateMood(house, pakshaIndex) {
    // pakshaIndex: 0 = Shukla, 1 = Krishna
    const isShukla = pakshaIndex === 0;
    const isFav = this.favourableHouses.includes(house);
    const pakKey = isShukla ? 'shukla' : 'krishna';
    if (house === 8) {
      return { label: 'cautious', reasonKey: `moon_house_8_chandrashtama_${pakKey}` };
    }
    if (!isFav && !isShukla) {
      return { label: 'cautious', reasonKey: `moon_house_${house}_unfavourable_${pakKey}` };
    }
    if (isFav && isShukla) {
      return { label: 'favourable', reasonKey: `moon_house_${house}_favourable_${pakKey}` };
    }
    return { label: 'neutral', reasonKey: `moon_house_${house}_${isFav ? 'favourable' : 'unfavourable'}_${pakKey}` };
  }
};
