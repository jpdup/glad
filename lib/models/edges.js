import { Container } from './container.js'
import { Edge } from './edge.js'

/**
 * List of edges
 */
export class Edges extends Array {
  /**
   * Source -> targets index, built on first use and rebuilt when the edge count changes.
   * @returns {Map<Container, Array<Container>>}
   */
  _targetsBySource () {
    if (!this._index || this._indexLength !== this.length) {
      this._index = new Map()
      for (const edge of this) {
        let list = this._index.get(edge.source)
        if (!list) { list = []; this._index.set(edge.source, list) }
        list.push(edge.target)
      }
      this._indexLength = this.length
    }
    return this._index
  }

  /**
   * Remove any edges that has match the given target
   * @param {Container} node
   */
  dropEdgeWithThisSource (node) {
    const listOfEdgeToDrop = []
    this.forEach(edge => {
      if (edge.source === node) {
        listOfEdgeToDrop.push(edge)
      }
    })
    listOfEdgeToDrop.forEach(edgeToDrop => {
      const index = this.indexOf(edgeToDrop)
      if (index !== -1) {
        this.splice(index, 1)
      }
    })
    this.invalidateIndex()
  }

  /**
   * Remove any edges that has match the given target
   * @param {Container} node
   */
  dropEdgeWithThisTarget (node) {
    const listOfEdgeToDrop = []
    this.forEach(edge => {
      if (edge.target === node) {
        listOfEdgeToDrop.push(edge)
      }
    })
    listOfEdgeToDrop.forEach(edgeToDrop => {
      const index = this.indexOf(edgeToDrop)
      if (index !== -1) {
        this.splice(index, 1)
      }
    })
    this.invalidateIndex()
  }

  /**
   * @param {Container} source
   * @param {Container} target
   * @returns {Edge|object}
   */
  getEdge (source, target) {
    return this.find(edge => edge.isMatch(source, target))
  }

  /**
   * @param {Container} sourceNode
   * @returns {Edges}
   */
  getListOfTargetForThisSource (sourceNode) {
    // noinspection JSValidateTypes
    return this.filter(edge => edge.source === sourceNode)
  }

  /**
   * @param {Container} sourceNode
   * @param {Array<Container>|Set<Container>} listOfPossibleTargets - pass a Set when calling repeatedly, to avoid rebuilding one each call
   * @returns {number}
   */
  getTotalMatchingTargetForThisSource (sourceNode, listOfPossibleTargets) {
    const targets = this._targetsBySource().get(sourceNode)
    if (!targets) return 0
    const possible = listOfPossibleTargets instanceof Set ? listOfPossibleTargets : new Set(listOfPossibleTargets)
    let total = 0
    for (const target of targets) {
      if (possible.has(target)) total++
    }
    return total
  }

  /**
   * Drop the source -> targets index. Call after re-pointing an edge's source or target;
   * adding or removing edges through this class does it already.
   */
  invalidateIndex () {
    this._index = null
  }

  /**
   * console display
   */
  print () {
    this.forEach(edge => {
      console.info(edge.source.toString() + '  ->  ' + edge.target.toString())
    })
  }

  /**
   * Sort by name
   */
  sortByName () {
    this.sort((edgeA, edgeB) => {
      // primary sorting based on Source text
      let compareResult = edgeA.source.name.localeCompare(edgeB.source.name)
      if (compareResult === 0) {
        // secondary based on target text
        compareResult = edgeA.target.name.localeCompare(edgeB.target.name)
      }
      return compareResult
    })
  }

  /**
   * @returns {Array<object>}
   */
  toBasicJSON () {
    const list = []
    this.forEach(edge => {
      list.push(edge.toBasicJSON())
    })
    return list
  }

  /**
   * @param {Container} source
   * @param {Container} target
   * @returns {Edge}
   */
  upsertEdge (source, target) {
    let edgeFound = this.getEdge(source, target)
    if (!edgeFound) {
      edgeFound = new Edge(source, target)
      this.push(edgeFound)
      this.invalidateIndex()
    }
    return edgeFound
  }
}
