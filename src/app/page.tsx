import { COLLEGE_PROGRAMS } from '../data/directory';
import { TESDA_PROGRAMS } from '../data/tesda';
import { HomeView } from '../components/RouteViews';

export default function Page() {
  const courseProfileCount = COLLEGE_PROGRAMS.length;
  const tesdaQualificationCount = TESDA_PROGRAMS.length;
  const careerPathCount = new Set(
    TESDA_PROGRAMS.flatMap((program) => program.careerPaths),
  ).size;

  return (
    <HomeView
      courseProfileCount={courseProfileCount}
      tesdaQualificationCount={tesdaQualificationCount}
      careerPathCount={careerPathCount}
    />
  );
}
