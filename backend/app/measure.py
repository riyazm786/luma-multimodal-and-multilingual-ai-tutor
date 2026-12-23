from time import perf_counter
from statistics import mean
from backend.app.models.domain import LearnerType
import psutil
# Freeze the original repository's English development cases for reproducibility.
test_queries = [["What is photosynthesis and how do leaves absorb light?", "Photosynthesis"],
    ["How does the water cycle cause clouds and rain?", "Water Cycle"],
    ["How do we cut a pizza into equal halves and quarters?", "Fractions (Halves and Quarters)"],
    ["Which planet do we live on and how does it orbit the sun?", "Solar System"],
    ["Tell me about chlorophyll and carbon dioxide", "Photosynthesis"],
    ["What is evaporation from lakes and oceans?", "Water Cycle"],
    ["Which shape has three corners and looks like a pizza slice?", "Shapes and Colors (Montessori)"],
    ["How do we count one two three apples in a basket?", "Counting Numbers 1 to 5 (Montessori)"],
    ["What happens when an ice cube melts into water and steam?", "States of Matter: Solid, Liquid, and Gas"],
    ["Why do North and South magnetic poles attract each other?", "Magnets and Magnetic Poles (CBSE Grade 6)"],
    ["What happens when blue litmus paper is dipped in sour lemon acid?", "Acids, Bases, and Salts (CBSE Grade 7)"],
    ["How does the human heart pump blood through four chambers to the lungs?", "Human Circulatory System (CBSE Grade 10)"],
    ["Explain Ohm's Law voltage current and resistance formula V equals I R", "Electricity and Ohm's Law (CBSE Grade 10)"],
    ["How do we calculate heights using sine cosine and tangent in a right triangle?", "Trigonometry and Right Triangles (CBSE Grade 10)"]]
eval_cases = [["Carbon dioxide", "Carbon dioxide", True, "Exact scientific term"],
    ["CO2", "Carbon dioxide", True, "Scientific abbreviation"],
    ["1/2", "Half", True, "Math fraction numeral"],
    ["Half", "Half", True, "Math fraction word"],
    ["Earth", "Earth", True, "Planetary exact match"],
    ["Plastic stones", "Oxygen", False, "Completely incorrect answer"],
    ["Sun", "Carbon dioxide", False, "Wrong concept component"]]
def measure(retriever, evaluator):
    ranks, retrieval, grading, correct = [],[],[],[]
    for query, target in test_queries:
        start=perf_counter()
        hits=retriever.retrieve(query,top_k=3)
        retrieval.append((perf_counter()-start)*1000)
        ranks.append(next((1/i for i,(c,score) in enumerate(hits,1)
                           if score >= .15 and target.casefold() in c.metadata["concept"].casefold()),0))
    for ans, expected, outcome, _ in eval_cases:
        start=perf_counter()
        result=evaluator.evaluate(ans,expected,"Benchmark",LearnerType.GENERAL)
        grading.append((perf_counter()-start)*1000)
        correct.append(bool(result[0])==outcome)
    return dict(rag_precision_at_1=ranks.count(1)/len(ranks),rag_mean_reciprocal_rank=mean(ranks),
                average_rag_retrieval_ms=round(mean(retrieval),3),assessment_scoring_accuracy=mean(correct),
                average_assessment_eval_ms=round(mean(grading),3),active_curriculum_concepts=len(retriever.get_all_topics()),
                retrieval_cases=len(ranks),scoring_cases=len(correct),memory_footprint_rss_mb=round(psutil.Process().memory_info().rss/1048576,2))
