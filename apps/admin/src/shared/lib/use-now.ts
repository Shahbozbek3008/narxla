import { useState } from 'react';

export const useNow = () => useState(Date.now)[0];
