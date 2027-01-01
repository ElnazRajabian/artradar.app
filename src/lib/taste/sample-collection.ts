/**
 * Sample taste-quiz collection.
 * Every record was copied from the Art Institute of Chicago or Metropolitan Museum
 * Open Access APIs. Titles, artists, dates, and mediums are the museum values.
 * Images are CC0 / public domain and stored in /public/taste-samples.
 */
export interface SampleArtworkRecord {
  id: string
  title: string
  artist: string
  year: number | null
  medium: string | null
  dimensions: string | null
  artworkType: string | null
  imagePath: string
  sourceUrl: string
  license: string
  credit: string
}

export const SAMPLE_ARTWORKS: SampleArtworkRecord[] = [
  {
    "id": "aic-27992",
    "title": "A Sunday on La Grande Jatte — 1884",
    "artist": "Georges Seurat",
    "year": 1884,
    "medium": "Oil on canvas",
    "dimensions": "207.5 × 308.1 cm (81 3/4 × 121 1/4 in.)",
    "artworkType": "Painting",
    "imagePath": "/taste-samples/aic-27992.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/27992",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-20684",
    "title": "Paris Street; Rainy Day",
    "artist": "Gustave Caillebotte",
    "year": 1877,
    "medium": "Oil on canvas",
    "dimensions": "212.2 × 276.2 cm (83 1/2 × 108 3/4 in.); Framed: 241.3 × 306.1 × 10.2 cm (95 × 120 1/2 × 4 in.)",
    "artworkType": "Painting",
    "imagePath": "/taste-samples/aic-20684.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/20684",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-16568",
    "title": "Water Lilies",
    "artist": "Claude Monet",
    "year": 1906,
    "medium": "Oil on canvas",
    "dimensions": "89.9 × 94.1 cm (35 3/8 × 37 1/16 in.); Framed: 103.2 × 107 × 5.8 cm (40 5/8 × 42 1/8 × 2 1/4 in.)",
    "artworkType": "Painting",
    "imagePath": "/taste-samples/aic-16568.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/16568",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-28560",
    "title": "The Bedroom",
    "artist": "Vincent van Gogh",
    "year": 1889,
    "medium": "Oil on canvas",
    "dimensions": "73.6 × 92.3 cm (29 × 36 5/8 in.); Framed: 88.9 × 108 × 8.9 cm (35 × 42 1/2 × 3 1/2 in.)",
    "artworkType": "Painting",
    "imagePath": "/taste-samples/aic-28560.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/28560",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-863",
    "title": "Pastoral Landscape with Ruins",
    "artist": "Adriaen van de Velde",
    "year": 1664,
    "medium": "Oil on canvas",
    "dimensions": "67 × 78.4 cm (26 3/8 × 30 7/8 in.); Framed: 81.3 × 92.4 × 6.4 cm (32 × 36 3/8 × 2 1/2 in.)",
    "artworkType": "Painting",
    "imagePath": "/taste-samples/aic-863.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/863",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-94841",
    "title": "The Song of the Lark",
    "artist": "Jules Breton",
    "year": 1884,
    "medium": "Oil on canvas",
    "dimensions": "110.6 × 85.8 cm (43 1/2 × 33 3/4 in.); Framed: 142.3 × 116.9 cm (56 × 46 in.)",
    "artworkType": "Painting",
    "imagePath": "/taste-samples/aic-94841.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/94841",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-63554",
    "title": "Big River, from the Rancherie, Mendocino, California",
    "artist": "Carleton Watkins",
    "year": 1863,
    "medium": "Albumen print",
    "dimensions": "40 × 52.5 cm (15 3/4 × 20 11/16 in.); Mount: 55 × 68.4 cm (21 11/16 × 26 15/16 in.); Image/paper: 40.1 × 52.6 cm (15 3/4 × 20 11/16 in.)",
    "artworkType": "Photograph",
    "imagePath": "/taste-samples/aic-63554.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/63554",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-66535",
    "title": "Music - A Sequence of Ten Cloud Photographs, No. II",
    "artist": "Alfred Stieglitz",
    "year": 1922,
    "medium": "Gelatin silver print",
    "dimensions": "Image/paper/first mount: 23.8 × 19.3 cm (9 3/8 × 7 5/8 in.); Second mount: 56.5 × 46.2 cm (22 1/4 × 18 1/4 in.)",
    "artworkType": "Photograph",
    "imagePath": "/taste-samples/aic-66535.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/66535",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-11344",
    "title": "Sadie Pfeifer, a Cotton Mill Spinner, Lancaster, South Carolina",
    "artist": "Lewis Wickes Hine",
    "year": 1908,
    "medium": "Gelatin silver print",
    "dimensions": "Image/paper: 11.6 × 15.3 cm (4 5/8 × 6 1/16 in.)",
    "artworkType": "Photograph",
    "imagePath": "/taste-samples/aic-11344.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/11344",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-11343",
    "title": "Italian Family, Chicago",
    "artist": "Lewis Wickes Hine",
    "year": 1910,
    "medium": "Gelatin silver print",
    "dimensions": "Image: 11.6 × 17 cm (4 5/8 × 6 3/4 in.); Paper: 12.7 × 17.8 cm (5 × 7 1/16 in.)",
    "artworkType": "Photograph",
    "imagePath": "/taste-samples/aic-11343.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/11343",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-18075",
    "title": "The cannon 'Mons Meg' at Edinburgh Castle, and a private in the 2nd battalion of Royal Scots who garrisoned the Castle in 1846",
    "artist": "David Octavius Hill",
    "year": 1846,
    "medium": "Salted paper print",
    "dimensions": "Image/paper: 27.5 × 37.1 cm (10 7/8 × 14 5/8 in.); Mount: 38.9 × 50.8 cm (15 3/8 × 20 in.)",
    "artworkType": "Photograph",
    "imagePath": "/taste-samples/aic-18075.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/18075",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-66434",
    "title": "Georgia O'Keeffe—Hands and Thimble",
    "artist": "Alfred Stieglitz",
    "year": 1919,
    "medium": "Palladium print",
    "dimensions": "Image: 24.4 × 19.4 cm (9 5/8 × 7 11/16 in.); Paper: 25.1 × 20.3 cm (9 15/16 × 8 in.)",
    "artworkType": "Photograph",
    "imagePath": "/taste-samples/aic-66434.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/66434",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-11320",
    "title": "Adam",
    "artist": "Auguste Rodin",
    "year": 1876,
    "medium": "Bronze with dark brown patina",
    "dimensions": "198.1 × 73.7 cm (78 × 29 in.); Base: 76.2 × 73.7 cm (30 × 29 in.)",
    "artworkType": "Sculpture",
    "imagePath": "/taste-samples/aic-11320.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/11320",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-11143",
    "title": "The Fear of Love",
    "artist": "Jean-Louis Lemoyne",
    "year": 1742,
    "medium": "Terracotta",
    "dimensions": "36.5 × 19.1 cm (14 3/8 × 7 1/2 in.)",
    "artworkType": "Sculpture",
    "imagePath": "/taste-samples/aic-11143.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/11143",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-153",
    "title": "The Lost Pleiade",
    "artist": "Randolph Rogers",
    "year": 1874,
    "medium": "Marble",
    "dimensions": "H.: 129.5 cm (51 in.)",
    "artworkType": "Sculpture",
    "imagePath": "/taste-samples/aic-153.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/153",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-73413",
    "title": "Bust of a Youth (Saint John the Baptist)",
    "artist": "Francesco Mochi",
    "year": 1630,
    "medium": "Marble on variegated black marble socle",
    "dimensions": "40.5 × 33 × 29 cm (15 7/8 × 13 × 11 3/8 in.)",
    "artworkType": "Sculpture",
    "imagePath": "/taste-samples/aic-73413.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/73413",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-18754",
    "title": "Bust of a Woman",
    "artist": "Charles Henri Joseph Cordier",
    "year": 1851,
    "medium": "Bronze",
    "dimensions": "71.5 × 40.6 × 29.2 cm (28 3/16 × 16 × 11 1/2 in.)",
    "artworkType": "Sculpture",
    "imagePath": "/taste-samples/aic-18754.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/18754",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-156538",
    "title": "Chicago Stock Exchange Trading Room: Reconstruction at the Art Institute of Chicago",
    "artist": "Adler & Sullivan, Architects",
    "year": 1893,
    "medium": "Mixed media recreation of room",
    "dimensions": "Room is roughly 5,704 square feet (not including gallery)",
    "artworkType": "Installation",
    "imagePath": "/taste-samples/aic-156538.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/156538",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-217536",
    "title": "Crèche",
    "artist": "Neapolitan",
    "year": 1725,
    "medium": "Mixed media including cloth, cork, gouache, metal, moss, papier-mâché, polychrome, terracotta, straw, watercolor, wax, and wood",
    "dimensions": "Overall: 430 × 465 × 140 cm (169 5/16 × 183 1/8 × 55 1/8 in.)",
    "artworkType": "Installation",
    "imagePath": "/taste-samples/aic-217536.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/217536",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-89503",
    "title": "Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series \"Thirty-Six Views of Mount Fuji (Fugaku sanjurokkei)\"",
    "artist": "Katsushika Hokusai",
    "year": 1825,
    "medium": "Color woodblock print; oban",
    "dimensions": "25.4 × 37.6 cm (10 × 14 3/4 in.)",
    "artworkType": "Print",
    "imagePath": "/taste-samples/aic-89503.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/89503",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-61603",
    "title": "Ballet at the Paris Opéra",
    "artist": "Hilaire Germain Edgar Degas",
    "year": 1877,
    "medium": "Pastel over monotype on cream laid paper",
    "dimensions": "Plate: 35.2 × 70.6 cm (13 7/8 × 27 13/16 in.); Sheet: 35.9 × 71.9 cm (14 3/16 × 28 5/16 in.)",
    "artworkType": "Drawing and Watercolor",
    "imagePath": "/taste-samples/aic-61603.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/61603",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-16776",
    "title": "After the Hurricane, Bahamas",
    "artist": "Winslow Homer",
    "year": 1899,
    "medium": "Transparent watercolor, with touches of opaque watercolor, rewetting, blotting and scraping, over graphite, on moderately thick, moderately textured (twill texture on verso), ivory wove paper",
    "dimensions": "37.2 × 54.2 cm (14 11/16 × 21 3/8 in.)",
    "artworkType": "Drawing and Watercolor",
    "imagePath": "/taste-samples/aic-16776.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/16776",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-4",
    "title": "Priest and Boy",
    "artist": "Lawrence Carmichael Earle",
    "year": 1865,
    "medium": "Watercolor over graphite on cream wove paper",
    "dimensions": "47.2 × 34.5 cm (18 5/8 × 13 5/8 in.)",
    "artworkType": "Drawing and Watercolor",
    "imagePath": "/taste-samples/aic-4.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/4",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-64884",
    "title": "Mohnköpfe (Poppyheads) (Dress or Furnishing Fabric)",
    "artist": "Koloman (Kolo) Moser",
    "year": 1900,
    "medium": "Silk, wild silk, and cotton, warp-float faced 15:1 satin weave self-patterned by ground weft floats; woven on loom with Jacquard attachment; right selvage present",
    "dimensions": "182.9 × 113 cm (72 × 44 1/2 in.); Repeat: 45.5 × 29.8 cm (17 7/8 × 11 3/4 in.)",
    "artworkType": "Textile",
    "imagePath": "/taste-samples/aic-64884.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/64884",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-198126",
    "title": "Lady Filmer in her Drawing Room",
    "artist": "Mary Georgiana Caroline, Lady Filmer",
    "year": 1863,
    "medium": "Albumen prints, collage and watercolor",
    "dimensions": "Image: 22.5 × 28.2 cm (8 7/8 × 11 1/8 in.); Mount: 36.9 × 42.8 cm (14 1/2 × 16 13/16 in.)",
    "artworkType": "Mixed Media",
    "imagePath": "/taste-samples/aic-198126.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/198126",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "aic-160144",
    "title": "The Sick Child I",
    "artist": "Edvard Munch",
    "year": 1896,
    "medium": "Transfer lithograph printed from two stones in pale blue and black ink on ivory wove paper",
    "dimensions": "Image: 42 × 57.2 cm (16 9/16 × 22 9/16 in.); Sheet: 48.3 × 63.5 cm (19 1/16 × 25 in.)",
    "artworkType": "Print",
    "imagePath": "/taste-samples/aic-160144.jpg",
    "sourceUrl": "https://www.artic.edu/artworks/160144",
    "license": "CC0 / Public Domain",
    "credit": "Art Institute of Chicago"
  },
  {
    "id": "met-259595",
    "title": "Burying the Dead on the Battlefield of Antietam, September 1862",
    "artist": "Alexander Gardner",
    "year": 1862,
    "medium": "Albumen silver print from glass negative",
    "dimensions": "Image: 7.1 x 10 cm (2 13/16 x 3 15/16 in.)\r\nMount: 7.3 x 10.6 cm (2 7/8 x 4 3/16 in.)",
    "artworkType": "Photographs",
    "imagePath": "/taste-samples/met-259595.jpg",
    "sourceUrl": "https://www.metmuseum.org/art/collection/search/259595",
    "license": "CC0 / Public Domain",
    "credit": "The Metropolitan Museum of Art"
  },
  {
    "id": "met-259596",
    "title": "Antietam Bridge, On the Sharpsburg and Boonsboro Turnpike, No. 1, September 1862",
    "artist": "Alexander Gardner",
    "year": 1862,
    "medium": "Albumen silver print from glass negative",
    "dimensions": "",
    "artworkType": "Photographs",
    "imagePath": "/taste-samples/met-259596.jpg",
    "sourceUrl": "https://www.metmuseum.org/art/collection/search/259596",
    "license": "CC0 / Public Domain",
    "credit": "The Metropolitan Museum of Art"
  },
  {
    "id": "met-259598",
    "title": "Pontoon Bridge, Across the Potomac, at Berlin, Maryland, November 1862",
    "artist": "Alexander Gardner",
    "year": 1862,
    "medium": "Albumen silver print from glass negative",
    "dimensions": "",
    "artworkType": "Photographs",
    "imagePath": "/taste-samples/met-259598.jpg",
    "sourceUrl": "https://www.metmuseum.org/art/collection/search/259598",
    "license": "CC0 / Public Domain",
    "credit": "The Metropolitan Museum of Art"
  },
  {
    "id": "met-259600",
    "title": "Burnside Bridge, Across the Antietam, near Sharpsburg, No. 1, September 1862",
    "artist": "Alexander Gardner",
    "year": 1862,
    "medium": "Albumen silver print from glass negative",
    "dimensions": "",
    "artworkType": "Photographs",
    "imagePath": "/taste-samples/met-259600.jpg",
    "sourceUrl": "https://www.metmuseum.org/art/collection/search/259600",
    "license": "CC0 / Public Domain",
    "credit": "The Metropolitan Museum of Art"
  }
]

